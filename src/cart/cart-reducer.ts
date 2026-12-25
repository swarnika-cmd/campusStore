import type { Product } from '@/types/product';

// Matches the per-line limit enforced by place_order() in database/orders.sql.
export const MAX_QTY_PER_ITEM = 10;

export type CartLine = {
  product: Product;
  quantity: number;
};

export type CartState = {
  // keyed by product id so add/increment are O(1) and duplicates impossible
  lines: Record<string, CartLine>;
};

export type CartAction =
  | { type: 'add'; product: Product }
  | { type: 'increment'; productId: string }
  | { type: 'decrement'; productId: string }
  | { type: 'remove'; productId: string }
  | { type: 'clear' }
  | { type: 'hydrate'; state: CartState };

export const emptyCart: CartState = { lines: {} };

function setQuantity(state: CartState, productId: string, quantity: number): CartState {
  const line = state.lines[productId];
  if (!line) return state;
  if (quantity <= 0) {
    const { [productId]: _removed, ...rest } = state.lines;
    return { lines: rest };
  }
  const capped = Math.min(quantity, MAX_QTY_PER_ITEM);
  if (capped === line.quantity) return state;
  return { lines: { ...state.lines, [productId]: { ...line, quantity: capped } } };
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const existing = state.lines[action.product.id];
      if (existing) return setQuantity(state, action.product.id, existing.quantity + 1);
      return {
        lines: { ...state.lines, [action.product.id]: { product: action.product, quantity: 1 } },
      };
    }
    case 'increment': {
      const line = state.lines[action.productId];
      return line ? setQuantity(state, action.productId, line.quantity + 1) : state;
    }
    case 'decrement': {
      const line = state.lines[action.productId];
      return line ? setQuantity(state, action.productId, line.quantity - 1) : state;
    }
    case 'remove':
      return setQuantity(state, action.productId, 0);
    case 'clear':
      return emptyCart;
    case 'hydrate':
      // If the user already added items before storage finished loading,
      // keep those rather than overwriting them with the older saved cart.
      return Object.keys(state.lines).length > 0 ? state : sanitizeCart(action.state);
    default:
      return state;
  }
}

/** Drops malformed lines from persisted data instead of crashing on them. */
export function sanitizeCart(value: unknown): CartState {
  const lines: Record<string, CartLine> = {};
  const raw = (value as CartState | null)?.lines;
  if (!raw || typeof raw !== 'object') return emptyCart;
  for (const [id, line] of Object.entries(raw)) {
    const qty = Number(line?.quantity);
    const price = Number(line?.product?.price);
    if (!line?.product || String(line.product.id) !== id) continue;
    if (!Number.isInteger(qty) || qty <= 0 || !Number.isFinite(price) || price < 0) continue;
    lines[id] = { product: line.product, quantity: Math.min(qty, MAX_QTY_PER_ITEM) };
  }
  return { lines };
}

export function cartLines(state: CartState): CartLine[] {
  return Object.values(state.lines);
}

export function cartCount(state: CartState): number {
  return cartLines(state).reduce((sum, line) => sum + line.quantity, 0);
}

/** Total in paise to avoid floating-point drift (0.1 + 0.2), shown as rupees. */
export function cartTotalPaise(state: CartState): number {
  return cartLines(state).reduce(
    (sum, line) => sum + Math.round(line.product.price * 100) * line.quantity,
    0
  );
}

export function formatRupees(paise: number): string {
  const rupees = paise / 100;
  return `₹${Number.isInteger(rupees) ? rupees : rupees.toFixed(2)}`;
}
