import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = categories.find((item) => item.id === id);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {!category ? (
        <View style={styles.card}>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.bodyText}>
            No campus category matched ID &quot;{id ?? 'unknown'}&quot;. Use the
            Back button to return to Home.
          </Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.badge}>Category #{category.id}</Text>
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.placeholder}>Products coming next</Text>
          <Text style={styles.bodyText}>
            In Assignment 4, this screen will display campus items filtered
            specifically for {category.name}.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F6FA',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DBEAFE',
    color: '#1E3A8A',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  placeholder: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1D4ED8',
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
});