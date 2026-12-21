import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/ProductCard';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';

import { supabase } from '../../../utils/supabase';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [category, setCategory] = useState<Category | undefined>();
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      setCategory(undefined);
      setCategoryProducts([]);

      if (!supabase) {
        if (!active) return;
        setError('Supabase is not configured. Check your .env file.');
        setLoading(false);
        return;
      }

      const [categoryResult, productResult] = await Promise.all([
        supabase
          .from('category')
          .select('id,name,image')
          .eq('id', id)
          .maybeSingle(),
        supabase
          .from('products')
          .select('id,name,image,category_id,quantity,price')
          .eq('category_id', id)
          .order('id', { ascending: true }),
      ]);

      if (!active) return;

      if (categoryResult.error) {
        setError(`Category: ${categoryResult.error.message}`);
      } else if (productResult.error) {
        setError(`Products: ${productResult.error.message}`);
      } else {
        const row = categoryResult.data;
        setCategory(row ? { ...row, id: String(row.id) } : undefined);
        setCategoryProducts(
          (productResult.data ?? []).map((item) => ({
            ...item,
            id: String(item.id),
            category_id: String(item.category_id),
            price: Number(item.price),
          }))
        );
      }

      setLoading(false);
    }

    void load();

    return () => {
      active = false;
    };
  }, [id]);

  // Pad only the UI list with a layout-only empty cell for odd product counts.
  const gridItems: { key: string; product: Product | null }[] =
    categoryProducts.map((product) => ({
      key: `product-${product.id}`,
      product,
    }));

  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-column', product: null });
  }

  const handleAddProduct = (product: Product) => {
    Alert.alert(
      'Cart Coming Soon',
      `${product.name} (₹${product.price}) selected. Cart functionality is coming in a future update.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {loading ? (
        <View style={styles.stateContainer}>
          <View style={styles.stateCard}>
            <Text style={styles.stateText}>Loading products...</Text>
          </View>
        </View>
      ) : error ? (
        <View style={styles.stateContainer}>
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Unable to load category</Text>
            <Text style={styles.bodyText}>{error}</Text>
          </View>
        </View>
      ) : !category ? (
        <View style={styles.stateContainer}>
          <View style={styles.stateCard}>
            <Text style={styles.notFoundTitle}>Category not found</Text>
            <Text style={styles.bodyText}>
              No campus category matched ID &quot;{id ?? 'unknown'}&quot;. Use
              the Back button to return to Home.
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={gridItems}
          keyExtractor={(item) => item.key}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              <Text style={styles.title}>{category.name}</Text>
              <Text style={styles.countText}>
                {categoryProducts.length} campus essentials available
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.stateCard}>
              <Text style={styles.emptyTitle}>No products available yet</Text>
              <Text style={styles.bodyText}>
                This category is valid, but there are currently zero items
                listed under {category.name}. Check back soon!
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              {item.product ? (
                <ProductCard product={item.product} onAdd={handleAddProduct} />
              ) : null}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F6FA',
  },
  stateContainer: {
    padding: 16,
  },
  stateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  stateText: {
    fontSize: 15,
    color: '#475569',
  },
  errorCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 8,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#B91C1C',
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#B91C1C',
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
  },
  listContent: {
    padding: 16,
    paddingBottom: 28,
  },
  headerBlock: {
    gap: 4,
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  countText: {
    fontSize: 14,
    color: '#475569',
  },
  columnWrapper: {
    gap: 12,
    marginBottom: 12,
  },
  cardWrapper: {
    flex: 1,
    minWidth: 0,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
});
