import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-context';
import { useCart } from '@/cart/cart-context';
import { formatRupees, MAX_QTY_PER_ITEM, type CartLine } from '@/cart/cart-reducer';
import { BottomTabInset } from '@/constants/theme';
import { placeOrder } from '@/lib/orders';

export default function CartScreen() {
  const router = useRouter();
  const cart = useCart();
  const { session } = useAuth();
  const [placing, setPlacing] = useState(false);

  const checkout = async () => {
    if (!session) {
      router.push('/sign-in');
      return;
    }
    setPlacing(true);
    try {
      const orderId = await placeOrder(cart.lines);
      cart.clear();
      Alert.alert('Order placed', `Order #${orderId} is confirmed.`, [
        { text: 'View orders', onPress: () => router.push('/orders') },
        { text: 'OK' },
      ]);
    } catch (e) {
      // e.g. an item sold out since it was added; the cart is kept as-is.
      Alert.alert('Could not place order', e instanceof Error ? e.message : String(e));
    } finally {
      setPlacing(false);
    }
  };

  const renderLine = ({ item }: { item: CartLine }) => (
    <View style={styles.line}>
      <Image source={{ uri: item.product.image }} style={styles.thumb} />
      <View style={styles.lineBody}>
        <Text style={styles.lineName} numberOfLines={2}>
          {item.product.name}
        </Text>
        <Text style={styles.lineMeta}>
          {formatRupees(Math.round(item.product.price * 100))} × {item.quantity}
        </Text>
      </View>
      <View style={styles.stepper}>
        <Pressable
          onPress={() => cart.decrement(item.product.id)}
          style={styles.stepperButton}
          accessibilityRole="button"
          accessibilityLabel={`Remove one ${item.product.name}`}
        >
          <Text style={styles.stepperText}>−</Text>
        </Pressable>
        <Text style={styles.stepperCount}>{item.quantity}</Text>
        <Pressable
          onPress={() => cart.increment(item.product.id)}
          disabled={item.quantity >= MAX_QTY_PER_ITEM}
          style={[
            styles.stepperButton,
            item.quantity >= MAX_QTY_PER_ITEM && styles.disabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Add one more ${item.product.name}`}
        >
          <Text style={styles.stepperText}>+</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Your cart</Text>
        <Pressable onPress={() => router.push(session ? '/orders' : '/sign-in')}>
          <Text style={styles.link}>{session ? 'My orders' : 'Sign in'}</Text>
        </Pressable>
      </View>

      <FlatList
        data={cart.lines}
        keyExtractor={(line) => line.product.id}
        renderItem={renderLine}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyBody}>Tap ADD on any product to start an order.</Text>
          </View>
        }
      />

      {cart.lines.length > 0 && (
        <View style={styles.footer}>
          <View>
            <Text style={styles.totalLabel}>
              {cart.count} item{cart.count === 1 ? '' : 's'}
            </Text>
            <Text style={styles.total}>{formatRupees(cart.totalPaise)}</Text>
          </View>
          <Pressable
            onPress={checkout}
            disabled={placing}
            style={({ pressed }) => [
              styles.checkout,
              (pressed || placing) && styles.disabled,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.checkoutText}>
              {placing ? 'Placing…' : session ? 'Place order' : 'Sign in to order'}
            </Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F6FA' },
  header: {
    backgroundColor: '#13294B',
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  link: { fontSize: 14, fontWeight: '600', color: '#BFDBFE' },
  list: { padding: 16, gap: 10, paddingBottom: 24 },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  thumb: { width: 52, height: 52, borderRadius: 8, backgroundColor: '#F1F5F9' },
  lineBody: { flex: 1, gap: 4 },
  lineName: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  lineMeta: { fontSize: 13, color: '#475569' },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#13294B',
    borderRadius: 8,
  },
  stepperButton: { paddingHorizontal: 10, paddingVertical: 6 },
  stepperText: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  stepperCount: { minWidth: 18, textAlign: 'center', fontWeight: '700', color: '#FFFFFF' },
  disabled: { opacity: 0.5 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  emptyBody: { fontSize: 14, color: '#475569' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: BottomTabInset + 12,
  },
  totalLabel: { fontSize: 13, color: '#475569' },
  total: { fontSize: 20, fontWeight: '800', color: '#13294B' },
  checkout: {
    backgroundColor: '#13294B',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
  },
  checkoutText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
