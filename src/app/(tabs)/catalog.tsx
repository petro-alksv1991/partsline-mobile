import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronRight, Package } from 'lucide-react-native';
import { api } from '@/lib/api';
import { imageSource } from '@/lib/config';
import { colors } from '@/lib/theme';
import type { CategoryNode } from '@/lib/types';
import { TopBar, useCollapsibleSearch } from '@/components/TopBar';
import { ErrorView, Loading } from '@/components/ui';
import { useT } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';

/** Каталог: усі категорії з підкатегоріями (як бічне меню сайту). */
export default function Catalog() {
  const [open, setOpen] = useState<string | null>(null);
  const { onScroll, searchVisible } = useCollapsibleSearch();
  const t = useT(shopMessages);
  const q = useQuery({
    queryKey: ['categories'],
    queryFn: () => api<{ categories: CategoryNode[] }>('/categories').then((d) => d.categories),
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.appBg }}>
      <TopBar searchVisible={searchVisible} />
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorView message={(q.error as Error).message} onRetry={() => q.refetch()} />
      ) : (
        <Animated.FlatList
          data={q.data}
          onScroll={onScroll}
          scrollEventThrottle={16}
          keyExtractor={(c) => c.slug}
          refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} tintColor={colors.orange} />}
          ListHeaderComponent={<Text style={styles.h}>{t('catalogTitle')}</Text>}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          renderItem={({ item: c }) => {
            const expanded = open === c.slug;
            return (
              <View>
                <View style={styles.row}>
                  <Pressable
                    style={styles.rowMain}
                    onPress={() => router.push({ pathname: '/category/[slug]', params: { slug: c.slug } })}>
                    <View style={styles.thumb}>
                      {c.image ? (
                        <Image source={imageSource(c.image, 48)} style={StyleSheet.absoluteFill} contentFit="contain" />
                      ) : (
                        <Package size={24} color={colors.orange600} strokeWidth={1.5} />
                      )}
                    </View>
                    <Text style={styles.name}>{c.name}</Text>
                  </Pressable>
                  {c.children.length > 0 ? (
                    <Pressable hitSlop={10} style={styles.toggle} onPress={() => setOpen(expanded ? null : c.slug)} accessibilityLabel={t('subcategories')}>
                      {expanded ? <ChevronDown size={22} color={colors.gray500} /> : <ChevronRight size={22} color={colors.gray500} />}
                    </Pressable>
                  ) : null}
                </View>
                {expanded
                  ? c.children.map((s) => (
                      <Pressable
                        key={s.slug}
                        style={({ pressed }) => [styles.sub, pressed && { backgroundColor: colors.gray50 }]}
                        onPress={() => router.push({ pathname: '/category/[slug]', params: { slug: c.slug, sub: s.slug } })}>
                        <Text style={styles.subText}>{s.name}</Text>
                        <ChevronRight size={18} color={colors.gray300} />
                      </Pressable>
                    ))
                  : null}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 18, fontWeight: '600', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.gray200, marginLeft: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingRight: 8 },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  thumb: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  name: { flex: 1, fontSize: 17, fontWeight: '500', color: colors.gray800 },
  toggle: { padding: 12 },
  sub: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 76, paddingRight: 20, paddingVertical: 12 },
  subText: { fontSize: 15, color: colors.gray600, flex: 1 },
});
