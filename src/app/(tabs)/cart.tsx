import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Minus, Plus, ShoppingCart, X } from 'lucide-react-native';
import { imageSource } from '@/lib/config';
import { formatPrice } from '@/lib/format';
import { colors, radius } from '@/lib/theme';
import { useConfig } from '@/lib/useConfig';
import { cartTotal, useCart } from '@/store/cart';
import { Totals, TrustBox } from '@/components/Totals';
import { Button } from '@/components/ui';
import { useT } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';

/** Крок 1 «Contenu du panier» (components/cart/CartStep1.tsx). */
export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const t = useT(shopMessages);
  const { items, increment, decrement, remove, clear } = useCart();
  const config = useConfig();
  const net = cartTotal(items);
  const delivery = config.data?.deliveryPrice ?? 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.appBg }}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.h1}>{t('cartTitle')}</Text>
        {items.length ? (
          <Pressable
            onPress={() =>
              Alert.alert(t('clearCart'), t('clearCartConfirm'), [
                { text: t('cancel'), style: 'cancel' },
                { text: t('clear'), style: 'destructive', onPress: clear },
              ])
            }>
            <Text style={{ color: colors.red600, fontWeight: '500' }}>{t('clearCart')}</Text>
          </Pressable>
        ) : null}
      </View>
      {items.length === 0 ? (
        <View style={styles.empty}>
          <ShoppingCart size={56} color={colors.brandRed} />
          <Text style={{ fontSize: 16, color: colors.gray600 }}>{t('cartEmpty')}</Text>
          <Button title={t('home')} variant="black" onPress={() => router.navigate('/')} style={{ alignSelf: 'stretch', marginHorizontal: 40 }} />
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(i) => String(i.id)}
            contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 24 }}
            renderItem={({ item }) => (
              <View style={styles.line}>
                <Pressable
                  style={styles.thumb}
                  onPress={() => item.slug && router.push({ pathname: '/product/[slug]', params: { slug: item.slug } })}>
                  {item.image ? <Image source={imageSource(item.image, 72)} style={StyleSheet.absoluteFill} contentFit="contain" /> : null}
                </Pressable>
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Text
                      numberOfLines={3}
                      style={{ flex: 1, fontSize: 14, fontWeight: '600', color: colors.gray900 }}
                      onPress={() => item.slug && router.push({ pathname: '/product/[slug]', params: { slug: item.slug } })}>
                      {item.title}
                    </Text>
                    <Pressable hitSlop={10} onPress={() => remove(item.id)} accessibilityLabel={t('removeItem')}>
                      <X size={20} color={colors.gray400} />
                    </Pressable>
                  </View>
                  <Text style={{ fontSize: 13, color: colors.gray500 }}>{t('perPiece', { price: formatPrice(item.price) })}</Text>
                  {item.qty > item.productQuantity ? (
                    <Text style={{ fontSize: 13, color: colors.red600 }}>{t('delayedDelivery')}</Text>
                  ) : null}
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                    <View style={styles.stepper}>
                      <Pressable style={styles.stepBtn} onPress={() => decrement(item.id)} accessibilityLabel={t('decreaseQty')}>
                        <Minus size={16} color={colors.gray800} />
                      </Pressable>
                      <Text style={{ minWidth: 26, textAlign: 'center', fontWeight: '600' }}>{item.qty}</Text>
                      <Pressable style={styles.stepBtn} onPress={() => increment(item.id)} accessibilityLabel={t('increaseQty')}>
                        <Plus size={16} color={colors.gray800} />
                      </Pressable>
                    </View>
                    <Text style={{ fontSize: 16, fontWeight: '700' }}>{formatPrice(item.price * item.qty)}</Text>
                  </View>
                </View>
              </View>
            )}
            ListFooterComponent={
              <View style={{ gap: 12, marginTop: 4 }}>
                <Totals net={net} delivery={delivery} />
                <TrustBox />
              </View>
            }
          />
          <View style={styles.bottom}>
            <View>
              <Text style={{ fontSize: 12, color: colors.gray500 }}>{t('total')}</Text>
              <Text style={{ fontSize: 18, fontWeight: '700' }}>{formatPrice(net + delivery)}</Text>
            </View>
            <Button title={t('order')} style={{ flex: 1 }} onPress={() => router.push('/checkout')} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.white, paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.gray200 },
  h1: { fontSize: 24, fontWeight: '700' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  line: { flexDirection: 'row', gap: 12, backgroundColor: colors.white, borderRadius: radius['2xl'], padding: 12, borderWidth: 1, borderColor: colors.gray200 },
  thumb: { width: 72, height: 72 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.gray200, borderRadius: radius.md, height: 36 },
  stepBtn: { width: 34, height: '100%', alignItems: 'center', justifyContent: 'center' },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.gray200 },
});
