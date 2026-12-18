import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Car } from 'lucide-react-native';
import { api } from '@/lib/api';
import { useMarkAppointmentNotificationsSeen } from '@/lib/appointment-notifications';
import { colors, radius, shadow } from '@/lib/theme';
import type { Appointment } from '@/lib/types';
import { Empty, ErrorView, Loading } from '@/components/ui';
import { RequireAuth } from '@/components/RequireAuth';
import { useT, type Translator } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';

const fmt = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));

function statusOf(a: Appointment, t: Translator<keyof typeof accountMessages.fr>) {
  if (a.source === 'ADMIN') return { label: t('apptByGarage'), bg: colors.blue50, fg: colors.blue700 };
  if (a.status === 'ACCEPTED') return { label: t('apptConfirmed'), bg: colors.green50, fg: colors.green700 };
  if (a.status === 'REJECTED') return { label: t('apptRejected'), bg: colors.red50, fg: colors.red700 };
  return { label: t('apptPending'), bg: colors.amber50, fg: colors.amber700 };
}

export default function Appointments() {
  const t = useT(accountMessages);
  return (
    <>
      <Stack.Screen options={{ title: t('myAppointments') }} />
      <RequireAuth>
        <History />
      </RequireAuth>
    </>
  );
}

function History() {
  const t = useT(accountMessages);
  useMarkAppointmentNotificationsSeen();
  const q = useQuery({ queryKey: ['appointments', 'history'], queryFn: () => api<{ appointments: Appointment[] }>('/appointments/history') });
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={(q.error as Error).message} onRetry={q.refetch} />;
  return (
    <FlatList
      style={{ backgroundColor: colors.gray50 }}
      contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
      data={q.data?.appointments ?? []}
      keyExtractor={(a) => String(a.id)}
      refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}
      ListEmptyComponent={<Empty text={t('noAppointments')} />}
      renderItem={({ item }) => {
        const st = statusOf(item, t);
        return (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text style={{ fontWeight: '700', fontSize: 15 }}>{fmt(item.startDate, t.locale)}</Text>
              <Text style={[styles.badge, { backgroundColor: st.bg, color: st.fg }]}>{st.label}</Text>
            </View>
            {item.serviceTypeName ? <Text style={{ color: colors.gray800 }}>{item.serviceTypeName}</Text> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Car size={14} color={colors.gray500} />
              <Text style={{ color: colors.gray600 }}>{item.carNumber}</Text>
            </View>
            {item.description ? <Text style={{ color: colors.gray500, fontSize: 13 }}>{item.description}</Text> : null}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.xl, padding: 14, gap: 6, ...shadow.card },
  badge: { fontSize: 12, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
});
