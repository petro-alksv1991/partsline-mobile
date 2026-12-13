import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Car, ChevronLeft, FileText, Info, RefreshCw, ScrollText, ShoppingCart } from 'lucide-react-native';
import { api } from '@/lib/api';
import { imageSource } from '@/lib/config';
import { formatPrice } from '@/lib/format';
import { colors, radius } from '@/lib/theme';
import type { ProductDetail, SimilarProduct } from '@/lib/types';
import { Gallery } from '@/components/Gallery';
import { AccordionItem } from '@/components/Accordion';
import { AddToCartButton, QtyStepper } from '@/components/AddToCart';
import { CopyButton, ProductStock, SideIcon } from '@/components/product-bits';
import { Button, ErrorView, Loading } from '@/components/ui';

const COMPATIBILITY_INFO =
  "La compatibilité d'une pièce avec votre véhicule ne peut être confirmée qu'à l'aide de sa référence OE (numéro d'origine constructeur). Les caractéristiques indiquées sur la fiche produit sont fournies à titre informatif et ne garantissent pas une compatibilité exacte. Avant toute commande, nous vous invitons à comparer la référence OE proposée avec celle de votre pièce d'origine.";

export default function ProductScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const insets = useSafeAreaInsets();
  const [qty, setQty] = useState(1);
  const q = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api<{ product: ProductDetail; similar: SimilarProduct[] }>(`/products/${encodeURIComponent(slug)}`),
  });

  if (q.isLoading) return <Loading />;
  if (q.error || !q.data) {
    return (
      <>
        <Stack.Screen options={{ title: '' }} />
        <ErrorView message={(q.error as Error)?.message ?? 'Produit introuvable'} onRetry={() => q.refetch()} />
      </>
    );
  }
  const { product: p, similar } = q.data;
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
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <Stack.Screen options={{ title: p.category?.name ?? '' }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
        {p.category ? (
          <Pressable
            style={styles.back}
            onPress={() =>
              p.parentCategory
                ? router.push({ pathname: '/category/[slug]', params: { slug: p.parentCategory.slug, sub: p.category!.slug } })
                : router.push({ pathname: '/category/[slug]', params: { slug: p.category!.slug } })
            }>
            <ChevronLeft size={16} color={colors.gray500} />
            <Text style={{ color: colors.gray500, fontSize: 14 }}>{p.category.name}</Text>
          </Pressable>
        ) : null}
        <Gallery images={p.images} title={p.title} />
        <View style={{ padding: 16, gap: 16 }}>
          <View style={{ gap: 4 }}>
            {p.brand ? <Text style={styles.brand}>{p.brand}</Text> : null}
            <Text style={styles.title}>{p.title}</Text>
            {p.reference ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ color: colors.muted, fontSize: 14 }}>
                  Réf. : <Text style={{ color: colors.gray900 }}>{p.reference}</Text>
                </Text>
                <CopyButton value={p.reference} />
              </View>
            ) : null}
            <SideIcon side={p.side} height={56} />
          </View>

          <ProductStock quantityStock={p.quantityStock} quantityStore={p.quantityStore} />

          <View>
            <Text style={{ fontSize: 30, fontWeight: '600', color: colors.gray900 }}>{formatPrice(p.price)}</Text>
            <Text style={{ fontSize: 14, color: colors.muted, marginTop: 2 }}>TVA incluse</Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <QtyStepper value={qty} onChange={setQty} />
            <AddToCartButton product={cartProduct} qty={qty} style={{ flex: 1 }} />
          </View>

          <AccordionItem title="Caractéristiques" icon={FileText} defaultOpen>
            {p.specs.length > 0 ? (
              <View style={{ padding: 16, gap: 12 }}>
                {p.specs.map((row, i) => (
                  <View key={`${row.label}-${i}`}>
                    <Text style={{ color: colors.muted, fontSize: 14 }}>{row.label}</Text>
                    <Text style={{ fontSize: 15, color: colors.gray900, lineHeight: 21 }}>{row.value}</Text>
                  </View>
                ))}
              </View>
            ) : p.description ? (
              <Text style={{ padding: 16, color: colors.muted, fontSize: 14, lineHeight: 20 }}>{p.description}</Text>
            ) : (
              <Text style={{ padding: 16, color: colors.muted }}>—</Text>
            )}
          </AccordionItem>

          <View style={styles.info}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Info size={16} color={colors.gray900} />
              <Text style={{ fontWeight: '500', fontSize: 14 }}>Information sur la compatibilité</Text>
            </View>
            <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 18, marginTop: 6 }}>{COMPATIBILITY_INFO}</Text>
          </View>

          <CompatibleVehicles sku={p.sku} code={p.code} brand={p.brand} />

          <AccordionItem
            icon={ScrollText}
            title={
              <Text style={{ fontSize: 15, fontWeight: '500' }}>
                Références OE {p.oeReferences.length ? <Text style={{ color: colors.muted, fontWeight: '400' }}>({p.oeReferences.length})</Text> : null}
              </Text>
            }>
            <OeTable items={p.oeReferences} />
          </AccordionItem>

          {similar.length > 0 ? (
            <AccordionItem
              icon={RefreshCw}
              title={
                <Text style={{ fontSize: 15, fontWeight: '500' }}>
                  Références équivalentes <Text style={{ color: colors.muted, fontWeight: '400' }}>({similar.length})</Text>
                </Text>
              }>
              {similar.map((s, i) => (
                <Pressable
                  key={s.id}
                  onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: s.slug } })}
                  style={({ pressed }) => [styles.similar, i > 0 && { borderTopWidth: 1, borderTopColor: colors.gray200 }, pressed && { backgroundColor: colors.gray50 }]}>
                  <View style={{ width: 56, height: 56 }}>
                    {s.imageUrl ? <Image source={imageSource(s.imageUrl, 56)} style={StyleSheet.absoluteFill} contentFit="contain" /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={2} style={{ fontSize: 14, fontWeight: '500' }}>
                      {s.title}
                    </Text>
                    {s.sku ? <Text style={{ fontSize: 12, color: colors.muted }}>Réf. {s.sku}</Text> : null}
                  </View>
                  <Text style={{ fontWeight: '600', fontSize: 14 }}>{formatPrice(s.price)}</Text>
                </Pressable>
              ))}
            </AccordionItem>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <View>
          <Text style={{ fontSize: 18, fontWeight: '600' }}>{formatPrice(p.price)}</Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>TVA incluse</Text>
        </View>
        <AddToCartButton product={cartProduct} qty={qty} style={{ flex: 1 }} icon={<ShoppingCart size={18} color={colors.white} />} />
      </View>
    </View>
  );
}

function OeTable({ items }: { items: { name: string; code: string }[] }) {
  const [expanded, setExpanded] = useState(false);
  if (!items.length) return <Text style={{ padding: 16, color: colors.muted }}>—</Text>;
  const visible = expanded ? items : items.slice(0, 9);
  const remaining = items.length - 9;
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <View style={{ borderWidth: 1, borderColor: colors.gray200, borderRadius: radius.md, overflow: 'hidden' }}>
        <View style={[styles.oeRow, { paddingVertical: 8 }]}>
          <Text style={[styles.oeHead, { width: '45%' }]}>MARQUE</Text>
          <Text style={styles.oeHead}>RÉFÉRENCE</Text>
        </View>
        {visible.map((it, i) => (
          <View key={`${it.name}-${it.code}-${i}`} style={[styles.oeRow, i % 2 === 0 && { backgroundColor: colors.gray50 }]}>
            <Text style={{ width: '45%', fontWeight: '600', textTransform: 'uppercase', fontSize: 14 }}>{it.name}</Text>
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 14, flexShrink: 1 }}>{it.code}</Text>
              <CopyButton value={it.code} />
            </View>
          </View>
        ))}
      </View>
      {remaining > 0 && !expanded ? (
        <Button
          variant="outlineOrange"
          uppercase
          title={`Afficher ${remaining === 1 ? "l'autre" : `les ${remaining} autres`}`}
          onPress={() => setExpanded(true)}
          style={{ borderRadius: 999 }}
        />
      ) : null}
    </View>
  );
}

function CompatibleVehicles({ sku, code, brand }: { sku: string | null; code: string | null; brand: string | null }) {
  const [active, setActive] = useState(false);
  const canLoad = !!brand && !!(sku || code);
  const q = useQuery({
    queryKey: ['product-vehicles', sku, code, brand],
    enabled: active && canLoad,
    staleTime: 3600_000,
    queryFn: () => api<{ brands: string[] }>('/product/vehicles', { query: { sku, code, brand } }).then((d) => d.brands),
  });
  return (
    <AccordionItem title="Véhicules compatibles" icon={Car} onToggle={setActive}>
      {!canLoad ? (
        <Text style={styles.note}>Aucun véhicule compatible trouvé pour cette référence.</Text>
      ) : q.isLoading ? (
        <Text style={styles.note}>Chargement…</Text>
      ) : q.error ? (
        <Text style={styles.note}>Impossible de charger les véhicules compatibles.</Text>
      ) : !q.data?.length ? (
        <Text style={styles.note}>Aucun véhicule compatible trouvé pour cette référence.</Text>
      ) : (
        q.data.map((name, i) => (
          <Text key={name} style={[styles.vehicle, i > 0 && { borderTopWidth: 1, borderTopColor: colors.gray200 }]}>
            {name}
          </Text>
        ))
      )}
    </AccordionItem>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingTop: 12 },
  brand: { fontSize: 12, fontWeight: '500', letterSpacing: 0.5, color: colors.muted, textTransform: 'uppercase' },
  title: { fontSize: 24, fontWeight: '600', color: colors.gray900, lineHeight: 30 },
  info: { borderWidth: 1, borderColor: colors.gray200, borderRadius: radius.xl, padding: 16 },
  similar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  oeRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10 },
  oeHead: { fontSize: 12, color: colors.muted, letterSpacing: 0.5 },
  note: { padding: 16, color: colors.muted, fontSize: 14 },
  vehicle: { paddingHorizontal: 16, paddingVertical: 10, fontSize: 14 },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
  },
});
