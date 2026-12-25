import type { Category } from '@/types/category';
import type { Product } from '@/types/product';

import { supabase } from '../../utils/supabase';
import { loadWithCache, type Loaded } from './cache';

export const NOT_CONFIGURED = 'Supabase is not configured. Check your .env file.';

type ProductRow = {
  id: number | string;
  name: string;
  image: string;
  category_id: number | string;
  quantity: string;
  price: number | string;
};

type CategoryRow = { id: number | string; name: string; image: string };

// Postgres bigint ids arrive as numbers; the app keys everything by string.
export function toCategory(row: CategoryRow): Category {
  return { ...row, id: String(row.id) };
}

export function toProduct(row: ProductRow): Product {
  return {
    ...row,
    id: String(row.id),
    category_id: String(row.category_id),
    // numeric(10,2) can come back as a string
    price: Number(row.price),
  };
}

/** Escape LIKE wildcards so a search for "100%" matches literally. */
export function escapeLike(term: string): string {
  return term.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

function client() {
  if (!supabase) throw new Error(NOT_CONFIGURED);
  return supabase;
}

const PRODUCT_COLUMNS = 'id,name,image,category_id,quantity,price';

export function fetchCategories(): Promise<Loaded<Category[]>> {
  return loadWithCache('categories', async () => {
    const { data, error } = await client()
      .from('category')
      .select('id,name,image')
      .order('id', { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(toCategory);
  });
}

export type CategoryPage = {
  category: Category | null;
  products: Product[];
};

export function fetchCategoryPage(id: string): Promise<Loaded<CategoryPage>> {
  return loadWithCache(`category:${id}`, async () => {
    const db = client();
    const [categoryResult, productResult] = await Promise.all([
      db.from('category').select('id,name,image').eq('id', id).maybeSingle(),
      db
        .from('products')
        .select(PRODUCT_COLUMNS)
        .eq('category_id', id)
        .order('id', { ascending: true }),
    ]);
    if (categoryResult.error) throw new Error(`Category: ${categoryResult.error.message}`);
    if (productResult.error) throw new Error(`Products: ${productResult.error.message}`);
    return {
      category: categoryResult.data ? toCategory(categoryResult.data) : null,
      products: (productResult.data ?? []).map(toProduct),
    };
  });
}

export const SEARCH_LIMIT = 20;

export async function searchProducts(term: string): Promise<Product[]> {
  const query = term.trim();
  if (!query) return [];
  const { data, error } = await client()
    .from('products')
    .select(PRODUCT_COLUMNS)
    .ilike('name', `%${escapeLike(query)}%`)
    .order('name', { ascending: true })
    .limit(SEARCH_LIMIT);
  if (error) throw new Error(error.message);
  return (data ?? []).map(toProduct);
}
