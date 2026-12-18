import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ChevronLeft, ImageIcon, Search, X } from 'lucide-react-native';
import { api } from '@/lib/api';
import { imageSource } from '@/lib/config';
import { colors, radius } from '@/lib/theme';
import type { ListProduct } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';
import { Empty, ErrorView, Loading } from '@/components/ui';
import { useT } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';

type Suggestion = { id: number; title: string; slug: string; sku: string | null; code: string | null; images: { url: string }[] };

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Пошук за назвою, кодом або крос-кодом: підказки під час введення + повний список. */
export default function SearchScreen() {
  const params = useLocalSearchParams<{ q?: string }>();
  const insets = useSafeAreaInsets();
  const t = useT(shopMessages);
  const [text, setText] = useState(params.q ?? '');
  const [query, setQuery] = useState(params.q ?? '');
  const debounced = useDebounced(text.trim(), 300);
  const typing = text.trim() !== query;

  const suggest = useQuery({
    queryKey: ['autocomplete', debounced],
    enabled: typing && debounced.length >= 3,
    queryFn: ({ signal }) => api<{ items: Suggestion[] }>('/search/autocomplete', { query: { q: debounced }, signal }).then((d) => d.items),
  });

  const results = useInfiniteQuery({
    queryKey: ['search', query],
    enabled: query.length >= 3,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      api<{ products: ListProduct[]; totalCount: number; totalPages: number; currentPage: number }>('/search/products', {
        query: { q: query, page: pageParam },
      }),
    getNextPageParam: (last) => (last.currentPage < last.totalPages ? last.currentPage + 1 : undefined),
  });

  const submit = () => {
    Keyboard.dismiss();
    setQuery(text.trim());
  };
  const total = results.data?.pages[0]?.totalCount ?? 0;
  const items = results.data?.pages.flatMap((p) => p.products) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.appBg }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable hitSlop={10} onPress={() => router.back()} accessibilityLabel={t('back')}>
          <ChevronLeft size={28} color={colors.gray900} />
        </Pressable>
        <View style={styles.field}>
          <TextInput
            autoFocus={!params.q}
            value={text}
            onChangeText={setText}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor={colors.gray400}
            returnKeyType="search"
            onSubmitEditing={submit}
            autoCorrect={false}
            style={styles.input}
            accessibilityLabel={t('searchInputLabel')}
          />
          {suggest.isFetching ? <ActivityIndicator size="small" color={colors.gray400} /> : null}
          {text ? (
            <Pressable hitSlop={8} onPress={() => setText('')} accessibilityLabel={t('searchClear')}>
              <X size={18} color={colors.gray400} />
            </Pressable>
          ) : null}
        </View>
        <Pressable hitSlop={8} onPress={submit} accessibilityLabel={t('searchSubmit')}>
          <Search size={24} color={colors.white} />
        </Pressable>
      </View>

      {typing ? (
        <FlatList
          keyboardShouldPersistTaps="handled"
          data={debounced.length >= 3 ? suggest.data ?? [] : []}
          keyExtractor={(s) => String(s.id)}
          ListEmptyComponent={
            text.trim().length < 3 ? (
              <Text style={styles.hint}>{t('searchHint')}</Text>
            ) : undefined
          }
          renderItem={({ item }) => {
            const meta = [item.sku && `SKU: ${item.sku}`, item.code && t('searchCode', { code: item.code })].filter(Boolean).join(' · ');
            return (
              <Pressable
                style={({ pressed }) => [styles.sugg, pressed && { backgroundColor: colors.blue50 }]}
                onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: item.slug } })}>
                <View style={styles.thumb}>
                  {item.images[0]?.url ? (
                    <Image source={imageSource(item.images[0].url, 40)} style={{ width: 40, height: 40 }} contentFit="cover" />
                  ) : (
                    <ImageIcon size={20} color={colors.gray300} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '500' }}>
                    {item.title}
                  </Text>
                  {meta ? (
                    <Text numberOfLines={1} style={{ fontSize: 12, color: colors.gray500 }}>
                      {meta}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          }}
          ListFooterComponent={
            debounced.length >= 3 && (suggest.data?.length ?? 0) > 0 ? (
              <Pressable style={styles.all} onPress={submit}>
                <Search size={16} color={colors.blue600} />
                <Text style={{ color: colors.blue600, fontWeight: '500' }}>{t('seeAllResults')}</Text>
              </Pressable>
            ) : undefined
          }
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => String(p.id)}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
          ListHeaderComponent={
            query.length >= 3 && !results.isLoading ? (
              <FoundCount total={total} />
            ) : undefined
          }
          renderItem={({ item }) => <ProductCard product={item} />}
          onEndReached={() => results.hasNextPage && !results.isFetchingNextPage && results.fetchNextPage()}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            query.length < 3 ? (
              <Text style={styles.hint}>{t('searchHint')}</Text>
            ) : results.isLoading ? (
              <Loading />
            ) : results.error ? (
              <ErrorView message={(results.error as Error).message} onRetry={() => results.refetch()} />
            ) : (
              <Empty text={t('nothingFound')} />
            )
          }
          ListFooterComponent={results.isFetchingNextPage ? <ActivityIndicator color={colors.orange} /> : undefined}
        />
      )}
    </View>
  );
}

/** «N articles trouvés» з виділеним жирним числом (позиція числа залежить від мови). */
function FoundCount({ total }: { total: number }) {
  const t = useT(shopMessages);
  const [before, after = ''] = t.plural('foundCount', total, { count: '\u0000' }).split('\u0000');
  return (
    <Text style={{ fontSize: 14, color: colors.gray600 }}>
      {before}
      <Text style={{ fontWeight: '600' }}>{total}</Text>
      {after}
    </Text>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.headerBg, borderBottomWidth: 1, borderBottomColor: colors.headerBgBorder, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingBottom: 12 },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.white, borderRadius: radius.md, paddingHorizontal: 12, height: 42 },
  input: { flex: 1, fontSize: 16, color: colors.gray900, paddingVertical: 0 },
  hint: { padding: 20, color: colors.gray600, fontSize: 15 },
  sugg: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray100 },
  thumb: { width: 40, height: 40, borderRadius: 4, backgroundColor: colors.gray100, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  all: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, padding: 14 },
});
