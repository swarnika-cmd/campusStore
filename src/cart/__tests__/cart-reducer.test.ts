import {
  cartCount,
  cartReducer,
  cartTotalPaise,
  emptyCart,
  formatRupees,
  MAX_QTY_PER_ITEM,
  sanitizeCart,
  type CartState,
} from '../cart-reducer';
import type { Product } from '@/types/product';

const product = (id: string, price: number): Product => ({
  id,
  name: `Item ${id}`,
  image: 'https://example.com/x.png',
  category_id: '1',
  quantity: '1 unit',
  price,
});

const pen = product('1', 20);
const flask = product('2', 349.5);

function apply(...actions: Parameters<typeof cartReducer>[1][]): CartState {
  return actions.reduce(cartReducer, emptyCart);
}

describe('cartReducer', () => {
  it('adds a new product with quantity 1', () => {
    const state = apply({ type: 'add', product: pen });
    expect(state.lines['1']).toEqual({ product: pen, quantity: 1 });
  });

  it('adding the same product again increments instead of duplicating', () => {
    const state = apply({ type: 'add', product: pen }, { type: 'add', product: pen });
    expect(Object.keys(state.lines)).toEqual(['1']);
    expect(state.lines['1'].quantity).toBe(2);
  });

  it('caps quantity at the per-item limit', () => {
    const actions = Array.from({ length: MAX_QTY_PER_ITEM + 5 }, () => ({
      type: 'add' as const,
      product: pen,
    }));
    expect(apply(...actions).lines['1'].quantity).toBe(MAX_QTY_PER_ITEM);
  });

  it('returns the same state object when a capped increment changes nothing', () => {
    let state = emptyCart;
    for (let i = 0; i < MAX_QTY_PER_ITEM; i++) state = cartReducer(state, { type: 'add', product: pen });
    expect(cartReducer(state, { type: 'increment', productId: '1' })).toBe(state);
  });

  it('decrementing the last unit removes the line', () => {
    const state = apply({ type: 'add', product: pen }, { type: 'decrement', productId: '1' });
    expect(state.lines).toEqual({});
  });

  it('ignores increment/decrement for products not in the cart', () => {
    const state = apply({ type: 'add', product: pen });
    expect(cartReducer(state, { type: 'increment', productId: '99' })).toBe(state);
    expect(cartReducer(state, { type: 'decrement', productId: '99' })).toBe(state);
  });

  it('remove and clear', () => {
    const state = apply(
      { type: 'add', product: pen },
      { type: 'add', product: flask },
      { type: 'remove', productId: '1' }
    );
    expect(Object.keys(state.lines)).toEqual(['2']);
    expect(cartReducer(state, { type: 'clear' })).toEqual(emptyCart);
  });
});

describe('hydrate', () => {
  it('restores a saved cart into an empty one', () => {
    const saved = { lines: { '2': { product: flask, quantity: 3 } } };
    expect(cartReducer(emptyCart, { type: 'hydrate', state: saved })).toEqual(saved);
  });

  it('does not overwrite items added before storage finished loading', () => {
    const state = apply({ type: 'add', product: pen });
    const saved = { lines: { '2': { product: flask, quantity: 3 } } };
    expect(cartReducer(state, { type: 'hydrate', state: saved })).toBe(state);
  });
});

describe('totals', () => {
  it('counts units and totals in paise without float drift', () => {
    const state = apply(
      { type: 'add', product: pen },
      { type: 'add', product: pen },
      { type: 'add', product: flask }
    );
    expect(cartCount(state)).toBe(3);
    expect(cartTotalPaise(state)).toBe(2 * 2000 + 34950);
  });

  it('0.1 + 0.2 style prices sum exactly', () => {
    const state = apply(
      { type: 'add', product: product('a', 0.1) },
      { type: 'add', product: product('b', 0.2) }
    );
    expect(cartTotalPaise(state)).toBe(30);
  });

  it('formats rupees', () => {
    expect(formatRupees(4000)).toBe('₹40');
    expect(formatRupees(34950)).toBe('₹349.50');
  });
});

describe('sanitizeCart (persisted data)', () => {
  it('keeps valid lines and drops malformed ones', () => {
    const raw = {
      lines: {
        '1': { product: pen, quantity: 2 },
        '2': { product: flask, quantity: -1 }, // bad quantity
        '3': { product: pen, quantity: 1 }, // key does not match product id
        '4': { quantity: 1 }, // no product
      },
    };
    expect(sanitizeCart(raw)).toEqual({ lines: { '1': { product: pen, quantity: 2 } } });
  });

  it('clamps quantities above the limit', () => {
    const raw = { lines: { '1': { product: pen, quantity: 99 } } };
    expect(sanitizeCart(raw).lines['1'].quantity).toBe(MAX_QTY_PER_ITEM);
  });

  it.each([null, undefined, 'garbage', 42, { lines: null }])('returns empty for %p', (value) => {
    expect(sanitizeCart(value)).toEqual(emptyCart);
  });
});
