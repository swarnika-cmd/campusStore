import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-context';
import { formatRupees } from '@/cart/cart-reducer';
import { fetchMyOrders, type OrderSummary } from '@/lib/orders';

import { supabase } from '../../utils/supabase';

export default function OrdersScreen() {
  const { session } = useAuth();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchInto = useCallback(
    (isActive: () => boolean = () => true) =>
      fetchMyOrders()
        .then((rows) => {
          if (!isActive()) return;
          setOrders(rows);
          setError('');
        })
        .catch((e) => isActive() && setError(e instanceof Error ? e.message : String(e)))
        .finally(() => isActive() && setLoading(false)),
    []
  );

  useEffect(() => {
    if (!session) return;
    let active = true;
    fetchInto(() => active);
    return () => {
      active = false;
    };
  }, [session, fetchInto]);

  const refresh = () => {
    setLoading(true);
    void fetchInto();
  };

  if (!session) {
    return (
      <View style={styles.center}>
        <Text style={styles.body}>Sign in to see your orders.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={orders}
        keyExtractor={(order) => order.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        ListHeaderComponent={
          <View style={styles.headerRow}>
            <Text style={styles.signedInAs} numberOfLines={1}>
              {session.user.email}
            </Text>
            <Pressable onPress={() => supabase?.auth.signOut()} accessibilityRole="button">
              <Text style={styles.signOut}>Sign out</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={
          loading ? undefined : (
            <Text style={styles.body}>{error || 'No orders yet.'}</Text>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.orderId}>Order #{item.id}</Text>
              <Text style={styles.meta}>
                {new Date(item.createdAt).toLocaleString()} · {item.itemCount} item
                {item.itemCount === 1 ? '' : 's'}
              </Text>
            </View>
            <Text style={styles.total}>{formatRupees(Math.round(item.total * 100))}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F6FA' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  list: { padding: 16, gap: 10 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    gap: 12,
  },
  signedInAs: { flex: 1, fontSize: 13, color: '#475569' },
  signOut: { fontSize: 14, fontWeight: '600', color: '#B91C1C' },
  body: { fontSize: 14, color: '#475569', textAlign: 'center' },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  orderId: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  meta: { fontSize: 12, color: '#64748B', marginTop: 2 },
  total: { fontSize: 16, fontWeight: '800', color: '#13294B' },
});
