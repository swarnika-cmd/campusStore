import { Stack, useLocalSearchParams } from 'expo-router';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter(
    (product) => product.categoryId === id
  );

  const handleAddProduct = (product: Product) => {
    Alert.alert(
      'Cart Coming Soon',
      `${product.name} (₹${product.price}) selected. Cart functionality is coming in a future update.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {!category ? (
        <View style={styles.notFoundContainer}>
          <View style={styles.notFoundCard}>
            <Text style={styles.notFoundTitle}>Category not found</Text>
            <Text style={styles.bodyText}>
              No campus category matched ID &quot;{id ?? 'unknown'}&quot;. Use
              the Back button to return to Home.
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={categoryProducts}
          keyExtractor={(item) => item.id}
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
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No products available yet</Text>
              <Text style={styles.bodyText}>
                This category is valid, but there are currently zero items
                listed under {category.name}. Check back soon!
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <ProductCard product={item} onAdd={handleAddProduct} />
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
  notFoundContainer: {
    padding: 16,
  },
  notFoundCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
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
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardWrapper: {
    flex: 1,
    maxWidth: '48.5%',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
});