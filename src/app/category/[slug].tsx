import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Car, ChevronRight, SlidersHorizontal, X } from 'lucide-react-native';
import { api } from '@/lib/api';
import { imageSource } from '@/lib/config';
import { colors, radius } from '@/lib/theme';
import { createManufacturerMatcher, isPhantom } from '@/lib/product';
import type { CategoryProductsResponse, ListProduct, Manufacturer, Scheme, SubCategory } from '@/lib/types';
import { useVehicle } from '@/store/vehicle';
import { ProductCard } from '@/components/ProductCard';
import { CategoryScheme } from '@/components/CategoryScheme';
import { FilterSheet, type SortOrder } from '@/components/FilterSheet';
import { Empty, ErrorView, Loading } from '@/components/ui';
import { useT } from '@/i18n';
import { productMessages } from '@/i18n/messages/product';

type CategoryResponse = {
  category: { name: string; slug: string; description: string | null; children: SubCategory[] };
  sub: string | null;
  manufacturers: Manufacturer[];
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function CategoryScreen() {
  const t = useT(productMessages);
  const params = useLocalSearchParams<{ slug: string; sub?: string }>();
  const cat = useQuery({
    queryKey: ['category', params.slug],
    queryFn: () => api<CategoryResponse>(`/categories/${encodeURIComponent(params.slug)}`),
  });
  const rootSlug = cat.data?.category.slug ?? params.slug;
  const sub = params.sub || cat.data?.sub || '';
  const activeSub = cat.data?.category.children.find((c) => c.slug === sub);
  const findManufacturer = useMemo(() => createManufacturerMatcher(cat.data?.manufacturers ?? []), [cat.data?.manufacturers]);

  const title = sub ? activeSub?.name ?? '' : cat.data?.category.name ?? '';

  return (
    <View style={{ flex: 1, backgroundColor: colors.appBg }}>
      <Stack.Screen options={{ title }} />
      {cat.isLoading ? (
        <Loading />
      ) : cat.error ? (
        <ErrorView message={(cat.error as Error).message} onRetry={() => cat.refetch()} />
      ) : !sub ? (
        <FlatList
          data={cat.data?.category.children ?? []}
          keyExtractor={(c) => c.slug}
          ListHeaderComponent={
            <View style={{ padding: 16 }}>
              <Text style={styles.h1}>{cat.data?.category.name}</Text>
              {cat.data?.category.description ? <Text style={styles.desc}>{cat.data.category.description}</Text> : null}
            </View>
          }
          ListEmptyComponent={<Empty text={t('selectSubcategory')} />}
          ItemSeparatorComponent={() => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.gray200 }} />}
          renderItem={({ item }) => {
            const mfr = findManufacturer(item.name, item.description);
            return (
              <Pressable
                style={({ pressed }) => [styles.subRow, pressed && { backgroundColor: colors.gray50 }]}
                onPress={() => router.push({ pathname: '/category/[slug]', params: { slug: rootSlug, sub: item.slug } })}>
                <View style={{ width: 64, alignItems: 'center' }}>
                  {mfr?.image ? <Image source={imageSource(mfr.image, 64)} style={{ width: 64, height: 32 }} contentFit="contain" /> : null}
                  <View style={[styles.subThumb, !item.image && { backgroundColor: colors.gray100 }]}>
                    {item.image ? <Image source={imageSource(item.image, 64)} style={StyleSheet.absoluteFill} contentFit="contain" /> : null}
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.subName}>{item.name}</Text>
                  {item.description ? (
                    <Text numberOfLines={2} style={{ marginTop: 2, fontSize: 14, color: colors.gray600 }}>
                      {item.description}
                    </Text>
                  ) : null}
                </View>
                <ChevronRight size={20} color={colors.gray300} />
              </Pressable>
            );
          }}
        />
      ) : (
        <ProductList
          slug={rootSlug}
          sub={sub}
          subName={activeSub?.name ?? sub}
          subDescription={activeSub?.description ?? null}
          findManufacturer={findManufacturer}
        />
      )}
    </View>
  );
}

function ProductList({
  slug,
  sub,
  subName,
  subDescription,
  findManufacturer,
}: {
  slug: string;
  sub: string;
  subName: string;
  subDescription: string | null;
  findManufacturer: ReturnType<typeof createManufacturerMatcher>;
}) {
  const t = useT(productMessages);
  const vehicle = useVehicle((s) => s.selectedVehicle);
  const vehicleHydrated = useVehicle((s) => s.hydrated);
  const [attrs, setAttrs] = useState<string[]>([]);
  const [brandFilters, setBrandFilters] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOrder>('none');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [marker, setMarker] = useState<{ key: string; codeNorms: string[] } | null>(null);
  const carName = vehicle?.carName?.trim() ?? '';
  const ktype = vehicle?.kTypeNumber;

  useEffect(() => {
    setBrandFilters([]);
    setSort('none');
    setMarker(null);
  }, [sub, ktype]);

  const schemes = useQuery({
    queryKey: ['scheme', slug, sub, carName],
    enabled: !!carName,
    queryFn: () => api<{ schemes: Scheme[] }>('/category/scheme', { query: { slug, sub, carName } }).then((d) => d.schemes),
  });

  const products = useInfiniteQuery({
    queryKey: ['category-products', slug, sub, ktype, attrs, marker?.codeNorms],
    enabled: vehicleHydrated,
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      // Сервер повертає pending, поки OEM-кеш авто завантажується — повторюємо кожні 2 с, як сайт.
      for (;;) {
        const d = await api<CategoryProductsResponse>('/category/products', {
          signal,
          query: { slug, sub, page: pageParam, ktype, attr: attrs, codeNorm: marker?.codeNorms },
        });
        if (!d.pending) return d;
        await sleep(2000);
        if (signal.aborted) throw new Error('aborted');
      }
    },
    getNextPageParam: (last) => (last.currentPage < last.totalPages ? last.currentPage + 1 : undefined),
  });

  const first = products.data?.pages[0];
  const all = useMemo(() => products.data?.pages.flatMap((p) => p.products) ?? [], [products.data]);
  const brands = useMemo(() => [...new Set(all.map((p) => p.brand).filter((b): b is string => !!b))].sort(), [all]);
  const list = useMemo(() => {
    const filtered = brandFilters.length ? all.filter((p) => p.brand && brandFilters.includes(p.brand)) : all;
    if (sort === 'none') return filtered;
    return [...filtered].sort((a, b) => {
      const pa = isPhantom(a);
      const pb = isPhantom(b);
      if (pa !== pb) return pa ? 1 : -1;
      return sort === 'asc' ? a.price - b.price : b.price - a.price;
    });
  }, [all, brandFilters, sort]);
  const activeFilters = brandFilters.length + attrs.length + (sort !== 'none' ? 1 : 0);

  const header = (
    <View>
      <CategoryScheme
        schemes={schemes.data ?? []}
        selectedKey={marker?.key ?? null}
        onSelect={(key, codeNorms) => setMarker({ key, codeNorms })}
        onClear={(key) => setMarker((m) => (m?.key === key ? null : m))}
      />
      <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 10 }}>
        <Text style={styles.h1}>{subName}</Text>
        {subDescription ? <Text style={styles.desc}>{subDescription}</Text> : null}
        {!vehicle ? (
          <Pressable style={styles.vehicleHint} onPress={() => router.push('/vehicle')}>
            <Car size={20} color={colors.orange} />
            <Text style={{ flex: 1, color: colors.gray800, fontSize: 14 }}>{t('selectVehicleHint')}</Text>
            <ChevronRight size={18} color={colors.orange} />
          </Pressable>
        ) : null}
        {first ? (
          <View style={styles.countRow}>
            <Text style={{ fontSize: 14, color: colors.gray600, flex: 1 }}>
              {t('itemsFound')} <Text style={{ fontWeight: '600' }}>{first.totalCount}</Text>
              {vehicle ? <Text style={{ color: colors.orange600, fontWeight: '500' }}> — {t('compatibleWithVehicle')}</Text> : null}
            </Text>
          </View>
        ) : null}
        {attrs.length || brandFilters.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {[...brandFilters.map((b) => ({ key: `b:${b}`, label: b })), ...attrs.map((a) => ({ key: `a:${a}`, label: attrLabel(a, first) }))].map((f) => (
              <Pressable
                key={f.key}
                style={styles.chip}
                onPress={() =>
                  f.key.startsWith('b:')
                    ? setBrandFilters((x) => x.filter((v) => `b:${v}` !== f.key))
                    : setAttrs((x) => x.filter((v) => `a:${v}` !== f.key))
                }>
                <Text style={{ color: colors.orange, fontSize: 13, fontWeight: '500' }}>{f.label}</Text>
                <X size={14} color={colors.orange} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={products.isLoading ? [] : list}
        keyExtractor={(p) => String(p.id)}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: 110 }}
        renderItem={({ item, index }) => (
          <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
            <ProductCard product={item as ListProduct} manufacturer={findManufacturer(item.title, item.description)} priority={index < 2} />
          </View>
        )}
        onEndReachedThreshold={0.6}
        onEndReached={() => products.hasNextPage && !products.isFetchingNextPage && products.fetchNextPage()}
        refreshControl={<RefreshControl refreshing={products.isRefetching && !products.isFetchingNextPage} onRefresh={() => void products.refetch()} tintColor={colors.orange} />}
        ListEmptyComponent={
          products.isLoading || !vehicleHydrated ? (
            <Loading label={t('loadingProducts')} />
          ) : products.error ? (
            <ErrorView message={t('loadProductsError')} onRetry={() => products.refetch()} />
          ) : (
            <Empty text={vehicle ? t('noCompatibleItems') : t('noItemsInCategory')} />
          )
        }
        ListFooterComponent={products.isFetchingNextPage ? <ActivityIndicator style={{ margin: 20 }} color={colors.orange} /> : undefined}
        initialNumToRender={6}
        windowSize={9}
        removeClippedSubviews
      />
      {first ? (
        <View style={styles.floating} pointerEvents="box-none">
          <Pressable style={styles.filterBtn} onPress={() => setFiltersOpen(true)}>
            <SlidersHorizontal size={18} color={colors.white} />
            <Text style={{ color: colors.white, fontWeight: '600', fontSize: 15 }}>{t('filtersAndSort')}</Text>
            {activeFilters > 0 ? (
              <View style={styles.badge}>
                <Text style={{ color: colors.orange, fontSize: 12, fontWeight: '700' }}>{activeFilters}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      ) : null}
      <FilterSheet
        visible={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        brands={brands}
        brandFilters={brandFilters}
        onToggleBrand={(b) => setBrandFilters((x) => (x.includes(b) ? x.filter((v) => v !== b) : [...x, b]))}
        filters={first?.filters ?? []}
        selectedAttrs={attrs}
        onToggleAttr={(k) => setAttrs((x) => (x.includes(k) ? x.filter((v) => v !== k) : [...x, k]))}
        sort={sort}
        onSort={setSort}
        onReset={() => {
          setAttrs([]);
          setBrandFilters([]);
          setSort('none');
        }}
        total={first?.totalCount ?? 0}
      />
    </View>
  );
}

function attrLabel(key: string, data?: CategoryProductsResponse) {
  const [a, t] = key.split(':');
  const f = data?.filters?.find((x) => x.slug === a);
  return f?.terms.find((x) => x.slug === t)?.name ?? t;
}

const styles = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '600', color: colors.gray900 },
  desc: { fontSize: 14, color: colors.gray600, marginTop: 4 },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16, paddingVertical: 16, minHeight: 80 },
  subThumb: { width: 64, height: 64 },
  subName: { fontSize: 16, fontWeight: '600', color: colors.gray900 },
  vehicleHint: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.orange, backgroundColor: colors.orangeTint, borderRadius: radius.xl, padding: 12 },
  countRow: { flexDirection: 'row', alignItems: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: colors.orange, backgroundColor: colors.orange50, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  floating: { position: 'absolute', left: 0, right: 0, bottom: 24, alignItems: 'center' },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.orange,
    paddingHorizontal: 20,
    height: 48,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  badge: { backgroundColor: colors.white, borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
});
