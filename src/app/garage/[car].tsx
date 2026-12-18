import { useMemo, useState, type ComponentType } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Path } from 'react-native-svg';
import { ChevronRight, NotepadText } from 'lucide-react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { colors, radius, shadow } from '@/lib/theme';
import type { Maintenance } from '@/lib/types';
import { Empty, ErrorView, Loading } from '@/components/ui';
import { RequireAuth } from '@/components/RequireAuth';
import { CarPhoto, MaintenanceCard, RED, carKey, groupByCar } from '@/components/garage';
import { useT } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';
import { garageMessages } from '@/i18n/messages/garage';

export default function CarWorksScreen() {
  const t = useT(garageMessages);
  return (
    <>
      <Stack.Screen options={{ title: t('carWorksTitle') }} />
      <RequireAuth>
        <CarWorks />
      </RequireAuth>
    </>
  );
}

function CarWorks() {
  const { car } = useLocalSearchParams<{ car: string }>();
  const t = useT(garageMessages);
  const tc = useT(commonMessages);
  // «Prochain entretien» поки недоступний, тож за замовчуванням — історія робіт.
  const [view, setView] = useState<'history' | 'next'>('history');
  // Той самий ключ, що й на екрані гаража, — дані беруться з кешу без нового запиту.
  const q = useQuery({ queryKey: ['garage'], queryFn: () => api<{ maintenances: Maintenance[] }>('/account/garage') });
  const group = useMemo(
    () => groupByCar(q.data?.maintenances ?? []).find((g) => g.key === carKey(car ?? '')),
    [q.data, car],
  );

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={(q.error as Error).message || tc('serverError')} onRetry={q.refetch} />;
  if (!group) return <Empty text={t('noCarMaintenances')} />;

  const count = group.maintenances.length;

  return (
    <ScrollView
      style={{ backgroundColor: colors.gray50 }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 24 }}
      refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}>
      <View style={styles.car}>
        <View style={styles.corner} />
        <CarPhoto uri={group.carImage} label={group.carBrand ?? group.carNumber} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.carBrand} numberOfLines={1}>{(group.carBrand || t('myVehicle')).toUpperCase()}</Text>
          <Text style={styles.plate}>{group.carNumber.toUpperCase()}</Text>
          <Text style={{ fontSize: 12, color: RED, fontWeight: '600' }}>
            {t.plural('maintenances', count)}
          </Text>
        </View>
      </View>

      <View style={styles.tiles}>
        <Tile
          icon={OilCan}
          image={oilImage}
          title={t('nextMaintenance')}
          subtitle={t('nextMaintenanceSub')}
          disabled
        />
        <Tile
          icon={NotepadText}
          title={t('maintenanceHistory')}
          subtitle={t('maintenanceHistorySub')}
          active={view === 'history'}
          onPress={() => setView('history')}
        />
      </View>

      {view === 'history' ? group.maintenances.map((m) => <MaintenanceCard key={m.id} m={m} />) : null}
    </ScrollView>
  );
}

type Icon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

/** Масляна каністра (як індикатор оливи на приладовій панелі) у стилі іконок lucide. */
function OilCan({ size = 24, color = 'currentColor', strokeWidth = 2 }: { size?: number; color?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M3 11.5h4l1.5-2h5l1 2 6.5-2.5L13.5 17.5H5a2 2 0 0 1-2-2z" />
      <Path d="M10.5 9.5V7M8.5 7h4" />
      <Path d="M20.5 15.7c0 .8-.5 1.3-1.1 1.3s-1.1-.5-1.1-1.3c0-.6 1.1-1.9 1.1-1.9s1.1 1.3 1.1 1.9z" />
    </Svg>
  );
}

const oilImage = require('@/assets/images/category-shortcuts/huiles.png');

/** Плитка-перемикач розділу: зображення (або велика іконка), значок, назва, підпис і стрілка. */
function Tile({
  icon: I,
  image,
  title,
  subtitle,
  active,
  disabled,
  onPress,
}: {
  icon: Icon;
  image?: number;
  title: string;
  subtitle: string;
  active?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const t = useT(garageMessages);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected: !!active, disabled: !!disabled }}
      style={({ pressed }) => [styles.tile, active && styles.tileActive, disabled && styles.tileDisabled, pressed && { opacity: 0.85 }]}>
      <View style={styles.tileMedia}>
        {image ? (
          <Image source={image} style={StyleSheet.absoluteFill} contentFit="contain" />
        ) : (
          <I size={52} color={colors.gray400} strokeWidth={1.4} />
        )}
      </View>
      <View style={[styles.tileBadge, { backgroundColor: active ? RED : colors.gray900 }]}>
        <I size={20} color={colors.white} strokeWidth={2} />
      </View>
      <View style={styles.tileBody}>
        <View style={{ flex: 1 }}>
          <Text style={styles.tileTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{title}</Text>
          <Text style={styles.tileText} numberOfLines={1}>{disabled ? t('comingSoon') : subtitle}</Text>
        </View>
        <View style={[styles.tileChev, { backgroundColor: active ? RED : colors.gray600 }]}>
          <ChevronRight size={16} color={colors.white} strokeWidth={2.6} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, backgroundColor: colors.white, borderRadius: radius['2xl'], borderWidth: 1.5, borderColor: 'transparent', overflow: 'hidden', ...shadow.card },
  tileActive: { borderColor: RED },
  tileDisabled: { opacity: 0.5 },
  tileMedia: { height: 84, backgroundColor: colors.gray100, alignItems: 'center', justifyContent: 'center' },
  tileBadge: { position: 'absolute', top: 62, left: 10, width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.white },
  tileBody: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 20, paddingBottom: 10, paddingHorizontal: 10 },
  tileTitle: { fontSize: 14, fontWeight: '800', color: colors.gray900 },
  tileText: { fontSize: 11, color: colors.gray500, marginTop: 2 },
  tileChev: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  car: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderRadius: radius['2xl'], paddingVertical: 12, paddingRight: 12, paddingLeft: 10, overflow: 'hidden', ...shadow.card },
  corner: { position: 'absolute', top: -26, left: -26, width: 52, height: 52, backgroundColor: RED, transform: [{ rotate: '45deg' }] },
  carBrand: { fontWeight: '800', fontSize: 16, color: colors.gray900 },
  plate: { fontSize: 15, color: colors.gray700, letterSpacing: 0.5 },
});
