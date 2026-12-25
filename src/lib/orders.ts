import type { CartLine } from '@/cart/cart-reducer';

import { supabase } from '../../utils/supabase';
import { NOT_CONFIGURED } from './catalog';

export type OrderSummary = {
  id: string;
  total: number;
  createdAt: string;
  itemCount: number;
};

/** The payload place_order() expects; prices are deliberately not sent. */
export function toOrderPayload(lines: CartLine[]) {
  return lines.map((line) => ({
    product_id: Number(line.product.id),
    quantity: line.quantity,
  }));
}

export async function placeOrder(lines: CartLine[]): Promise<string> {
  if (!supabase) throw new Error(NOT_CONFIGURED);
  const { data, error } = await supabase.rpc('place_order', {
    p_items: toOrderPayload(lines),
  });
  if (error) throw new Error(error.message);
  return String(data);
}

export async function fetchMyOrders(): Promise<OrderSummary[]> {
  if (!supabase) throw new Error(NOT_CONFIGURED);
  // RLS limits this to the signed-in user's rows; no user filter needed here.
  const { data, error } = await supabase
    .from('orders')
    .select('id,total,created_at,order_items(quantity)')
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: String(row.id),
    total: Number(row.total),
    createdAt: row.created_at,
    itemCount: (row.order_items ?? []).reduce(
      (sum: number, item: { quantity: number }) => sum + item.quantity,
      0
    ),
  }));
}
