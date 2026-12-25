import { MAX_QTY_PER_ITEM } from '@/cart/cart-reducer';
import { useCart } from '@/cart/cart-context';
import type { Product } from '@/types/product';

import { ProductCard } from './ProductCard';

/** ProductCard wired to the shared cart. */
export function CartProductCard({ product }: { product: Product }) {
  const cart = useCart();
  return (
    <ProductCard
      product={product}
      quantity={cart.quantityOf(product.id)}
      onAdd={cart.add}
      onIncrement={cart.increment}
      onDecrement={cart.decrement}
      maxQuantity={MAX_QTY_PER_ITEM}
    />
  );
}
