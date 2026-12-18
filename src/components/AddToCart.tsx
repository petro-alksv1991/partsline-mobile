import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Minus, Plus, ShoppingCart } from 'lucide-react-native';
import { useCart, type CartItem } from '@/store/cart';
import { toast } from '@/store/toast';
import { colors, radius } from '@/lib/theme';
import { translate, useT } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';
import { Button } from './ui';

export type CartProduct = Omit<CartItem, 'qty'>;

export function useAddToCart() {
  const addItem = useCart((s) => s.addItem);
  return (product: CartProduct, qty = 1) => {
    addItem(product, qty);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    toast(translate(shopMessages, 'addedToCart', { title: product.title, qty }));
  };
}

/** Кругла помаранчева кнопка з кошиком (список товарів на мобільному сайті). */
export function AddToCartIcon({ product }: { product: CartProduct }) {
  const add = useAddToCart();
  const t = useT(shopMessages);
  return (
    <Pressable
      accessibilityLabel={t('addToCart')}
      onPress={() => add(product)}
      hitSlop={6}
      style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.8 }]}>
      <ShoppingCart size={20} color={colors.white} />
    </Pressable>
  );
}

export function AddToCartButton({ product, qty = 1, style, label, icon }: { product: CartProduct; qty?: number; style?: any; label?: string; icon?: ReactNode }) {
  const add = useAddToCart();
  const t = useT(shopMessages);
  return (
    <Button
      title={label ?? t('addToCart')}
      uppercase
      icon={icon ?? <ShoppingCart size={18} color={colors.white} />}
      onPress={() => add(product, qty)}
      style={style}
    />
  );
}

export function QtyStepper({ value, onChange, min = 1 }: { value: number; onChange: (v: number) => void; min?: number }) {
  const t = useT(shopMessages);
  return (
    <View style={styles.stepper}>
      <Pressable accessibilityLabel={t('decreaseQty')} style={styles.stepBtn} onPress={() => onChange(Math.max(min, value - 1))}>
        <Minus size={16} color={colors.gray800} />
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable accessibilityLabel={t('increaseQty')} style={styles.stepBtn} onPress={() => onChange(value + 1)}>
        <Plus size={16} color={colors.gray800} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.gray200, borderRadius: radius.lg, height: 46 },
  stepBtn: { width: 38, height: '100%', alignItems: 'center', justifyContent: 'center' },
  stepValue: { minWidth: 28, textAlign: 'center', fontSize: 16, fontWeight: '600', color: colors.gray900 },
});
