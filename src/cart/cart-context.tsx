import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';

import type { Product } from '@/types/product';

import {
  cartCount,
  cartLines,
  cartReducer,
  cartTotalPaise,
  emptyCart,
  type CartLine,
} from './cart-reducer';

export const CART_STORAGE_KEY = 'campusstore:cart:v1';

type CartContextValue = {
  lines: CartLine[];
  count: number;
  totalPaise: number;
  quantityOf: (productId: string) => number;
  add: (product: Product) => void;
  increment: (productId: string) => void;
  decrement: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, emptyCart);
  // Don't write until the saved cart has been read, or an empty first render
  // would overwrite it.
  const hydrated = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(CART_STORAGE_KEY)
      .then((raw) => {
        if (active && raw) dispatch({ type: 'hydrate', state: JSON.parse(raw) });
      })
      .catch(() => {
        // corrupt or unreadable storage: start with an empty cart
      })
      .finally(() => {
        hydrated.current = true;
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines: cartLines(state),
      count: cartCount(state),
      totalPaise: cartTotalPaise(state),
      quantityOf: (productId) => state.lines[productId]?.quantity ?? 0,
      add: (product) => dispatch({ type: 'add', product }),
      increment: (productId) => dispatch({ type: 'increment', productId }),
      decrement: (productId) => dispatch({ type: 'decrement', productId }),
      remove: (productId) => dispatch({ type: 'remove', productId }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [state]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
