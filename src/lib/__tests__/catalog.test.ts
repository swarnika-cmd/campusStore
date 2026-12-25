import { escapeLike, toCategory, toProduct } from '../catalog';
import { toOrderPayload } from '../orders';

describe('escapeLike', () => {
  it('escapes LIKE wildcards and backslashes', () => {
    expect(escapeLike('100%')).toBe('100\\%');
    expect(escapeLike('a_b')).toBe('a\\_b');
    expect(escapeLike('c:\\x')).toBe('c:\\\\x');
  });

  it('leaves ordinary text alone', () => {
    expect(escapeLike('steel flask')).toBe('steel flask');
  });
});

describe('row mapping', () => {
  it('normalises bigint ids to strings and numeric prices to numbers', () => {
    expect(
      toProduct({ id: 7, name: 'Pen', image: 'u', category_id: 2, quantity: '1', price: '19.50' })
    ).toEqual({ id: '7', name: 'Pen', image: 'u', category_id: '2', quantity: '1', price: 19.5 });
    expect(toCategory({ id: 3, name: 'Snacks', image: 'u' })).toEqual({
      id: '3',
      name: 'Snacks',
      image: 'u',
    });
  });
});

describe('toOrderPayload', () => {
  it('sends product ids and quantities but never prices', () => {
    const payload = toOrderPayload([
      {
        product: { id: '7', name: 'Pen', image: 'u', category_id: '2', quantity: '1', price: 1 },
        quantity: 3,
      },
    ]);
    expect(payload).toEqual([{ product_id: 7, quantity: 3 }]);
    expect(JSON.stringify(payload)).not.toContain('price');
  });
});
