import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { Check, ChevronDown, Clock, FileText, Package, X } from 'lucide-react-native';
import { api } from '@/lib/api';
import { imageSource } from '@/lib/config';
import { formatPrice } from '@/lib/format';
import { colors, radius, shadow } from '@/lib/theme';
import type { Order } from '@/lib/types';
import { Empty, ErrorView, Loading } from '@/components/ui';
import { RequireAuth } from '@/components/RequireAuth';
import { useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';

const STATUS: Record<string, { label: keyof typeof accountMessages.fr; bg: string; fg: string; dot: string; Icon: typeof Clock }> = {
  PENDING: { label: 'orderPending', bg: colors.amber50, fg: colors.amber700, dot: '#f59e0b', Icon: Clock },
  PROCESSING: { label: 'orderProcessing', bg: colors.blue50, fg: colors.blue700, dot: '#3b82f6', Icon: Clock },
  COMPLETED: { label: 'orderCompleted', bg: colors.green50, fg: colors.green700, dot: '#22c55e', Icon: Check },
  CANCELLED: { label: 'orderCancelled', bg: colors.red50, fg: colors.red700, dot: '#ef4444', Icon: X },
};

const longDate = (iso: string, locale: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });

export default function Orders() {
  const t = useT(accountMessages);
  return (
    <>
      <Stack.Screen options={{ title: t('myOrders') }} />
      <RequireAuth text={t('loginToSeeOrders')}>
        <OrdersList />
      </RequireAuth>
    </>
  );
}

function OrdersList() {
  const t = useT(accountMessages);
  const q = useQuery({ queryKey: ['orders'], queryFn: () => api<{ orders: Order[] }>('/account/orders') });
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={t('ordersLoadError')} onRetry={q.refetch} />;
  const orders = q.data?.orders ?? [];
  return (
    <FlatList
      style={{ backgroundColor: colors.gray50 }}
      contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
      data={orders}
      keyExtractor={(o) => String(o.id)}
      renderItem={({ item, index }) => <OrderCard order={item} defaultOpen={index === 0} />}
      refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}
      ListEmptyComponent={<Empty text={t('noOrders')} />}
    />
  );
}

function OrderCard({ order, defaultOpen }: { order: Order; defaultOpen?: boolean }) {
  const t = useT(accountMessages);
  const [open, setOpen] = useState(!!defaultOpen);
  const known = STATUS[order.status];
  // Невідомий статус із сервера показуємо як є.
  const meta = known ? { ...known, label: t(known.label) } : { label: order.status, bg: colors.gray100, fg: colors.gray600, dot: colors.gray400, Icon: Clock };
  return (
    <View style={styles.card}>
      <Pressable onPress={() => setOpen((v) => !v)} style={styles.head}>
        <View style={styles.icon}>
          <Package size={20} color={colors.gray700} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '600', fontSize: 15 }}>{t('orderNumber', { id: order.id })}</Text>
          <Text style={{ fontSize: 12, color: colors.gray500 }}>{longDate(order.createdAt, t.locale)}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: meta.bg }]}>
          <View style={[styles.badgeDot, { backgroundColor: meta.dot }]}>
            <meta.Icon size={10} color={colors.white} strokeWidth={3} />
          </View>
          <Text style={{ fontSize: 12, fontWeight: '500', color: meta.fg }}>{meta.label}</Text>
        </View>
        <ChevronDown size={20} color={colors.gray400} style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }} />
      </Pressable>
      {open ? (
        <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 14 }}>
          {order.items.map((it) => (
            <Pressable key={it.id} style={styles.item} disabled={!it.productSlug} onPress={() => it.productSlug && router.push(`/product/${it.productSlug}`)}>
              <View style={styles.thumb}>
                {it.image ? <Image source={imageSource(it.image, 56)} style={{ width: '100%', height: '100%' }} contentFit="contain" /> : <Package size={20} color={colors.gray300} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '500' }} numberOfLines={2}>{it.title}</Text>
                <Text style={{ fontSize: 12, color: colors.gray400 }}>× {it.qty}</Text>
              </View>
              <Text style={{ fontWeight: '600' }}>{formatPrice(it.price)}</Text>
            </Pressable>
          ))}
          <View style={styles.total}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <FileText size={16} color={colors.brandRed} />
              <Text style={{ color: colors.gray700 }}>{t('orderTotal')}</Text>
            </View>
            <Text style={{ color: colors.brandRed, fontWeight: '700', fontSize: 16 }}>{formatPrice(order.totalGross)}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius['2xl'], borderWidth: 1, borderColor: colors.gray200, ...shadow.card },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 },
  icon: { width: 44, height: 44, borderRadius: radius.xl, backgroundColor: colors.gray100, alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
  badgeDot: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 56, height: 56, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.gray100, backgroundColor: colors.gray50, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.red50, borderRadius: radius.xl, paddingHorizontal: 16, paddingVertical: 12 },
});
