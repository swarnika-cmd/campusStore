import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CartProductCard } from '@/components/CartProductCard';
import { CategoryCard } from '@/components/CategoryCard';
import { OfflineBanner } from '@/components/OfflineBanner';
import { BottomTabInset } from '@/constants/theme';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { Loaded } from '@/lib/cache';
import { fetchCategories, searchProducts, SEARCH_LIMIT } from '@/lib/catalog';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';

type SearchResult =
  | { term: string; status: 'done'; results: Product[] }
  | { term: string; status: 'error'; message: string };

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

export default function HomeScreen() {
  const router = useRouter();
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [offlineSince, setOfflineSince] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 300);
  // The latest finished search. It is "loading" whenever its term lags the
  // debounced query, so no state has to be reset synchronously in an effect.
  const [lastSearch, setLastSearch] = useState<SearchResult | null>(null);
  const search =
    lastSearch && lastSearch.term === debouncedQuery ? lastSearch : { status: 'loading' as const };

  const applyCategories = useCallback((result: Loaded<Category[]>) => {
    setCategoryList(result.data);
    setOfflineSince(result.fromCache ? result.savedAt : null);
    setError('');
  }, []);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((result) => active && applyCategories(result))
      .catch((e) => active && setError(errorMessage(e)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [applyCategories]);

  // One request per pause in typing; `active` drops responses that arrive
  // after a newer query has started, so results never flash out of order.
  useEffect(() => {
    if (!debouncedQuery) return;
    let active = true;
    searchProducts(debouncedQuery)
      .then((results) => {
        if (active) setLastSearch({ term: debouncedQuery, status: 'done', results });
      })
      .catch((e) => {
        if (active) setLastSearch({ term: debouncedQuery, status: 'error', message: errorMessage(e) });
      });
    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      applyCategories(await fetchCategories());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRefreshing(false);
    }
  };

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header: brand identity, campus badge, tagline, and location */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={styles.brandName}>CampusStore</Text>
          <View style={styles.campusBadge}>
            <Text style={styles.campusBadgeText}>North Campus</Text>
          </View>
        </View>

        <Text style={styles.tagline}>Ready for your next class</Text>

        <View style={styles.locationRow}>
          <Text style={styles.locationDot}>●</Text>
          <Text style={styles.locationText}>
            Main Quad · Library &amp; Hostel Blocks A–D
          </Text>
        </View>
      </View>

      {/* Scrollable main content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {offlineSince !== null && <OfflineBanner savedAt={offlineSince} />}

        {/* Product search across all categories */}
        <View style={styles.searchSection}>
          <Text style={styles.searchLabel}>Find campus essentials</Text>

          <View style={styles.searchInputRow}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search notebooks, snacks, bottles, desk gear..."
              placeholderTextColor="#64748B"
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />

            {searchQuery.length > 0 && (
              <Pressable
                style={({ pressed }) => [
                  styles.clearButton,
                  pressed && styles.clearButtonPressed,
                ]}
                onPress={() => setSearchQuery('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search text"
              >
                <Text style={styles.clearButtonText}>✕</Text>
              </Pressable>
            )}
          </View>

        </View>

        {searchQuery.trim().length > 0 && (
          <View style={styles.categorySection}>
            {search.status === 'loading' || searchQuery.trim() !== debouncedQuery ? (
              <Text style={styles.searchPreview}>Searching…</Text>
            ) : search.status === 'error' ? (
              <View style={styles.errorCard}>
                <Text style={styles.errorText}>Search failed: {search.message}</Text>
              </View>
            ) : search.results.length === 0 ? (
              <View style={styles.stateCard}>
                <Text style={styles.stateText}>
                  No products match &quot;{search.term}&quot;.
                </Text>
              </View>
            ) : (
              <>
                <Text style={styles.sectionTitle}>
                  {search.results.length === SEARCH_LIMIT
                    ? `Top ${SEARCH_LIMIT} results`
                    : `${search.results.length} result${search.results.length === 1 ? '' : 's'}`}
                </Text>
                <View style={styles.categoryGrid}>
                  {search.results.map((product) => (
                    <View key={product.id} style={styles.resultCell}>
                      <CartProductCard product={product} />
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>
        )}

        {/* Shop by Category intro + live Supabase 2-column grid */}
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionBody}>
            Browse everyday college supplies curated for lecture halls, study
            sessions, and dorm life. Tap any category below to open it.
          </Text>

          {loading ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateText}>Loading categories...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : categoryList.length === 0 ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateText}>No categories available.</Text>
            </View>
          ) : (
            <View style={styles.categoryGrid}>
              {categoryList.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onPress={handleCategoryPress}
                />
              ))}
            </View>
          )}
        </View>

        {/* Campus quick guide preserved from Assignment 1 */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Campus Browsing Guide</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Study &amp; Class</Text>
            <Text style={styles.infoValue}>
              Notebooks, pens, calculators, desk lamps
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dorm &amp; Hydration</Text>
            <Text style={styles.infoValue}>
              Steel flasks, extension cords, storage bins
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Quick Fuel</Text>
            <Text style={styles.infoValue}>
              Trail mix, instant noodles, cold brew cans
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F6FA',
  },
  header: {
    backgroundColor: '#13294B',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 18,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  campusBadge: {
    backgroundColor: '#24477A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  campusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DBEAFE',
  },
  tagline: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: '500',
    color: '#E2E8F0',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  locationDot: {
    fontSize: 10,
    color: '#34D399',
  },
  locationText: {
    fontSize: 13,
    color: '#CBD5E1',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: BottomTabInset + 24,
    gap: 16,
  },
  searchSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  searchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0F172A',
  },
  clearButton: {
    marginLeft: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonPressed: {
    opacity: 0.7,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  searchPreview: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  resultCell: {
    width: '48%',
    marginBottom: 12,
  },
  categorySection: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    marginBottom: 4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  stateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stateText: {
    fontSize: 14,
    color: '#475569',
  },
  errorCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B91C1C',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  infoRow: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#13294B',
  },
  infoValue: {
    fontSize: 13,
    color: '#475569',
  },
});
