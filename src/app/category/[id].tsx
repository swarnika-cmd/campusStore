import { Stack, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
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
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.headerBlock}>
            <Text style={styles.title}>{category.name}</Text>
            <Text style={styles.countText}>
              {categoryProducts.length} campus essentials available
            </Text>
          </View>

          <View style={styles.grid}>
            {categoryProducts.map((product) => (
              <View key={product.id} style={styles.cardWrapper}>
                <ProductCard product={product} onAdd={handleAddProduct} />
              </View>
            ))}
          </View>
        </ScrollView>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 14,
  },
  headerBlock: {
    gap: 4,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: '48%',
    marginBottom: 12,
  },
});