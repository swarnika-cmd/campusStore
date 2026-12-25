import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CartProductCard } from '@/components/CartProductCard';
import { OfflineBanner } from '@/components/OfflineBanner';
import type { Loaded } from '@/lib/cache';
import { fetchCategoryPage, type CategoryPage } from '@/lib/catalog';
import type { Product } from '@/types/product';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // Results are tagged with the id they belong to, so navigating to another
  // category shows "loading" until its own data arrives.
  const [loaded, setLoaded] = useState<{ id: string; result: Loaded<CategoryPage> } | null>(null);
  const [failed, setFailed] = useState<{ id: string; message: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const categoryId = String(id);
  const current = loaded?.id === categoryId ? loaded.result : null;
  const error = failed?.id === categoryId ? failed.message : '';
  const loading = !current && !error;
  const page = current?.data ?? null;
  const offlineSince = current?.fromCache ? current.savedAt : null;

  const load = useCallback(
    (isActive: () => boolean = () => true) =>
      fetchCategoryPage(categoryId)
        .then((result) => {
          if (!isActive()) return;
          setLoaded({ id: categoryId, result });
          setFailed(null);
        })
        .catch((e) => {
          if (isActive()) {
            setFailed({ id: categoryId, message: e instanceof Error ? e.message : String(e) });
          }
        }),
    [categoryId]
  );

  useEffect(() => {
    let active = true;
    load(() => active);
    return () => {
      active = false;
    };
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const category = page?.category ?? undefined;
  const categoryProducts = page?.products ?? [];

  // Pad only the UI list with a layout-only empty cell for odd product counts.
  const gridItems: { key: string; product: Product | null }[] =
    categoryProducts.map((product) => ({
      key: `product-${product.id}`,
      product,
    }));

  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-column', product: null });
  }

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
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          columnWrapperStyle={styles.columnWrapper}
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              {offlineSince !== null && <OfflineBanner savedAt={offlineSince} />}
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
                <CartProductCard product={item.product} />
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
