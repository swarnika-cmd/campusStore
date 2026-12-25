import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  // how many of this product are already in the cart
  quantity: number;
  onAdd: (product: Product) => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  maxQuantity?: number;
};

export function ProductCard({
  product,
  quantity,
  onAdd,
  onIncrement,
  onDecrement,
  maxQuantity = Infinity,
}: ProductCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          resizeMode="cover"
        />
      </View>

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity} numberOfLines={1}>
          {product.quantity}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.price}>₹{product.price}</Text>
        {quantity === 0 ? (
          <Pressable
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.addButtonPressed,
            ]}
            onPress={() => onAdd(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}
          >
            <Text style={styles.addButtonText}>ADD</Text>
          </Pressable>
        ) : (
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepperButton}
              onPress={() => onDecrement(product.id)}
              accessibilityRole="button"
              accessibilityLabel={`Remove one ${product.name}`}
            >
              <Text style={styles.stepperText}>−</Text>
            </Pressable>
            <Text style={styles.stepperCount} accessibilityLabel={`${quantity} in cart`}>
              {quantity}
            </Text>
            <Pressable
              style={[
                styles.stepperButton,
                quantity >= maxQuantity && styles.stepperButtonDisabled,
              ]}
              onPress={() => onIncrement(product.id)}
              disabled={quantity >= maxQuantity}
              accessibilityRole="button"
              accessibilityLabel={`Add one more ${product.name}`}
              accessibilityState={{ disabled: quantity >= maxQuantity }}
            >
              <Text style={styles.stepperText}>+</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  details: {
    marginTop: 10,
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    minHeight: 38,
  },
  quantity: {
    fontSize: 12,
    color: '#64748B',
  },
  footer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: '#13294B',
  },
  addButton: {
    backgroundColor: '#13294B',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  addButtonPressed: {
    opacity: 0.75,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#13294B',
    borderRadius: 8,
  },
  stepperButton: {
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  stepperButtonDisabled: {
    opacity: 0.4,
  },
  stepperText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  stepperCount: {
    minWidth: 16,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});