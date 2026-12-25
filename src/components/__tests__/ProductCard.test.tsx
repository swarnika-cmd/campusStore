import { fireEvent, render, screen } from '@testing-library/react-native';

import { formatSavedAt } from '../OfflineBanner';
import { ProductCard } from '../ProductCard';
import type { Product } from '@/types/product';

const pen: Product = {
  id: '1',
  name: 'Gel Pen',
  image: 'https://example.com/pen.png',
  category_id: '1',
  quantity: 'Pack of 5',
  price: 60,
};

async function setup(quantity: number, maxQuantity = 10) {
  const handlers = { onAdd: jest.fn(), onIncrement: jest.fn(), onDecrement: jest.fn() };
  await render(<ProductCard product={pen} quantity={quantity} maxQuantity={maxQuantity} {...handlers} />);
  return handlers;
}

it('shows ADD when the product is not in the cart', async () => {
  const { onAdd } = await setup(0);
  await fireEvent.press(screen.getByLabelText('Add Gel Pen'));
  expect(onAdd).toHaveBeenCalledWith(pen);
  expect(screen.queryByLabelText('Remove one Gel Pen')).toBeNull();
});

it('shows a stepper with the cart quantity once added', async () => {
  const { onIncrement, onDecrement } = await setup(2);
  expect(screen.getByText('2')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Add one more Gel Pen'));
  await fireEvent.press(screen.getByLabelText('Remove one Gel Pen'));
  expect(onIncrement).toHaveBeenCalledWith('1');
  expect(onDecrement).toHaveBeenCalledWith('1');
});

it('disables + at the per-item limit', async () => {
  const { onIncrement } = await setup(10, 10);
  await fireEvent.press(screen.getByLabelText('Add one more Gel Pen'));
  expect(onIncrement).not.toHaveBeenCalled();
});

describe('formatSavedAt', () => {
  const now = 1_000_000_000;
  it.each([
    [now - 10_000, 'just now'],
    [now - 5 * 60_000, '5 min ago'],
    [now - 3 * 3_600_000, '3 h ago'],
    [now - 2 * 86_400_000, '2 d ago'],
  ])('%p -> %p', (savedAt, label) => {
    expect(formatSavedAt(savedAt, now)).toBe(label);
  });
});
