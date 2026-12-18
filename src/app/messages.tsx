import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { BellRing, CircleCheck, CircleX } from 'lucide-react-native';
import { useMarkMessagesRead, useMessages } from '@/lib/messages';
import { colors, radius, shadow } from '@/lib/theme';
import type { ClientMessage } from '@/lib/types';
import { Empty, ErrorView, Loading } from '@/components/ui';
import { RequireAuth } from '@/components/RequireAuth';
import { useT } from '@/i18n';
import { garageMessages } from '@/i18n/messages/garage';

const fmt = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));

const KIND = {
  confirmation: { Icon: CircleCheck, fg: colors.green700, bg: colors.green50 },
  rejection: { Icon: CircleX, fg: colors.red700, bg: colors.red50 },
  reminder: { Icon: BellRing, fg: colors.brandRed, bg: colors.red50 },
} as const;

export default function Messages() {
  return (
    <RequireAuth>
      <MessageList />
    </RequireAuth>
  );
}

function MessageList() {
  const q = useMessages();
  const t = useT(garageMessages);
  // Позначаємо прочитаними після рендеру списку, тож «нові» ще підсвічені під час перегляду.
  useMarkMessagesRead();

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={(q.error as Error).message} onRetry={q.refetch} />;

  return (
    <FlatList
      style={{ backgroundColor: colors.gray50 }}
      contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
      data={q.data?.messages ?? []}
      keyExtractor={(m) => String(m.id)}
      refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}
      ListEmptyComponent={<Empty text={t('noMessages')} />}
      renderItem={({ item }) => <MessageCard m={item} />}
    />
  );
}

function MessageCard({ m }: { m: ClientMessage }) {
  const t = useT(garageMessages);
  const k = KIND[m.kind] ?? KIND.reminder;
  return (
    <View style={[styles.card, !m.read && styles.unread]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={[styles.icon, { backgroundColor: k.bg }]}>
          <k.Icon size={20} color={k.fg} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', fontSize: 15, color: colors.gray900 }}>{m.title}</Text>
          <Text style={{ fontSize: 12, color: colors.gray500 }}>{fmt(m.createdAt, t.locale)}</Text>
        </View>
        {!m.read ? <View style={styles.dot} /> : null}
      </View>
      <Text style={{ fontSize: 14, lineHeight: 20, color: colors.gray700 }}>{m.body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius['2xl'], padding: 14, gap: 10, ...shadow.card },
  unread: { borderLeftWidth: 4, borderLeftColor: colors.brandRed },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brandRed },
});
