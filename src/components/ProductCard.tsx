import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { imageSource } from '@/lib/config';
import { formatPrice } from '@/lib/format';
import { colors, radius, shadow } from '@/lib/theme';
import type { ListProduct, Manufacturer } from '@/lib/types';
import { AddToCartIcon } from './AddToCart';
import { useT } from '@/i18n';
import { productMessages } from '@/i18n/messages/product';
import { InStock, MadeToOrder, SideIcon } from './product-bits';

/** Картка товару — мобільна версія з components/category/CategoryProducts.tsx. */
export const ProductCard = memo(function ProductCard({
  product: p,
  manufacturer,
  priority,
}: {
  product: ListProduct;
  manufacturer?: Manufacturer | null;
  priority?: boolean;
}) {
  const t = useT(productMessages);
  const img = imageSource(p.images[0]?.url, 112);
  const cartProduct = {
    id: p.id,
    slug: p.slug,
    title: p.title,
    price: p.price,
    image: p.images[0]?.url,
    description: p.description ?? undefined,
    productQuantity: p.quantityStore,
  };
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: p.slug } })}
      style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.gray50 }]}>
      <View style={styles.imageCol}>
        {manufacturer?.image ? (
          <Image source={imageSource(manufacturer.image, 84)} style={styles.mfr} contentFit="contain" contentPosition="left" />
        ) : null}
        <View style={styles.imageBox}>
          {img ? (
            <Image source={img} style={StyleSheet.absoluteFill} contentFit="contain" priority={priority ? 'high' : 'normal'} transition={150} />
          ) : (
            <Text style={styles.noPhoto}>{t('photoUnavailable')}</Text>
          )}
        </View>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.title}>{p.title}</Text>
        {p.compatibilityUncertain ? (
          <View style={styles.uncertain}>
            <Text style={{ color: colors.amber700, fontSize: 12, fontWeight: '500' }}>{t('confirmBeforePurchase')}</Text>
          </View>
        ) : null}
        {p.description ? (
          <Text numberOfLines={3} style={styles.desc}>
            {p.description}
          </Text>
        ) : null}
        <SideIcon side={p.side} />
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(p.price)}</Text>
          <AddToCartIcon product={cartProduct} />
        </View>
        {p.quantityStock > 0 || p.quantityStore > 0 ? (
          <InStock quantityStock={p.quantityStock} quantityStore={p.quantityStore} />
        ) : (
          <MadeToOrder />
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: radius['2xl'],
    backgroundColor: colors.white,
    padding: 12,
    ...shadow.card,
  },
  imageCol: { width: 84, alignItems: 'center', gap: 4 },
  mfr: { width: 84, height: 24 },
  imageBox: { width: 84, height: 112, alignItems: 'center', justifyContent: 'center' },
  noPhoto: { fontSize: 10, color: colors.gray400, textAlign: 'center' },
  title: { fontSize: 16, fontWeight: '700', lineHeight: 21, color: colors.gray900 },
  uncertain: { marginTop: 4, alignSelf: 'flex-start', backgroundColor: colors.amber50, borderColor: colors.amber200, borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  desc: { marginTop: 4, fontSize: 14, lineHeight: 20, color: colors.gray600 },
  priceRow: { marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  price: { fontSize: 20, fontWeight: '700', color: colors.gray900, letterSpacing: -0.3 },
});
