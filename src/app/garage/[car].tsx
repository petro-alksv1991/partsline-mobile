import { useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { colors, radius, shadow } from '@/lib/theme';
import type { Maintenance } from '@/lib/types';
import { Empty, ErrorView, Loading } from '@/components/ui';
import { RequireAuth } from '@/components/RequireAuth';
import { BrandLogo, MaintenanceCard, RED, carKey, groupByCar } from '@/components/garage';

export default function CarWorksScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Travaux effectués' }} />
      <RequireAuth>
        <CarWorks />
      </RequireAuth>
    </>
  );
}

function CarWorks() {
  const { car } = useLocalSearchParams<{ car: string }>();
  // Той самий ключ, що й на екрані гаража, — дані беруться з кешу без нового запиту.
  const q = useQuery({ queryKey: ['garage'], queryFn: () => api<{ maintenances: Maintenance[] }>('/account/garage') });
  const group = useMemo(
    () => groupByCar(q.data?.maintenances ?? []).find((g) => g.key === carKey(car ?? '')),
    [q.data, car],
  );

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={(q.error as Error).message || 'Erreur serveur'} onRetry={q.refetch} />;
  if (!group) return <Empty text="Aucun entretien trouvé pour ce véhicule." />;

  const count = group.maintenances.length;

  return (
    <ScrollView
      style={{ backgroundColor: colors.gray50 }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 24 }}
      refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}>
      <View style={styles.car}>
        <View style={styles.corner} />
        <BrandLogo brand={group.carBrand} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.carBrand} numberOfLines={1}>{(group.carBrand || 'Mon véhicule').toUpperCase()}</Text>
          <Text style={styles.plate}>{group.carNumber.toUpperCase()}</Text>
          <Text style={{ fontSize: 12, color: RED, fontWeight: '600' }}>
            {count} {count > 1 ? 'entretiens' : 'entretien'}
          </Text>
        </View>
      </View>

      {group.maintenances.map((m) => <MaintenanceCard key={m.id} m={m} />)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  car: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderRadius: radius['2xl'], paddingVertical: 12, paddingRight: 12, paddingLeft: 10, overflow: 'hidden', ...shadow.card },
  corner: { position: 'absolute', top: -26, left: -26, width: 52, height: 52, backgroundColor: RED, transform: [{ rotate: '45deg' }] },
  carBrand: { fontWeight: '800', fontSize: 16, color: colors.gray900 },
  plate: { fontSize: 15, color: colors.gray700, letterSpacing: 0.5 },
});
