import { useMemo, type ComponentType } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  Calendar,
  CalendarDays,
  CalendarPlus,
  CarFront,
  ChevronRight,
  Gauge,
  MessageCircleMore,
  Phone,
} from 'lucide-react-native';
import { api } from '@/lib/api';
import { useUnreadMessages } from '@/lib/messages';
import { colors, radius, shadow } from '@/lib/theme';
import type { Maintenance } from '@/lib/types';
import { Empty, ErrorView, Loading } from '@/components/ui';
import { RequireAuth } from '@/components/RequireAuth';
import { useT } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';
import { garageMessages } from '@/i18n/messages/garage';
import { CarPhoto, Meta, RED, fmtDate, fmtKm, groupByCar, type CarGroup } from '@/components/garage';

type Icon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const heroCar = require('@/assets/images/garage/hero-car.jpg');

const PHONES = [
  { href: 'tel:+33780400612', label: '+33 7 80 40 06 12' },
  { href: 'tel:+33666049553', label: '+33 6 66 04 95 53' },
];

export default function Garage() {
  return (
    <RequireAuth>
      <GarageContent />
    </RequireAuth>
  );
}

function GarageContent() {
  const q = useQuery({ queryKey: ['garage'], queryFn: () => api<{ maintenances: Maintenance[] }>('/account/garage') });
  const groups = useMemo(() => groupByCar(q.data?.maintenances ?? []), [q.data]);
  const unread = useUnreadMessages();
  const t = useT(garageMessages);
  const tc = useT(commonMessages);

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={(q.error as Error).message || tc('serverError')} onRetry={q.refetch} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.appBg }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}>
        <Hero />
        <ContactCard />

        <View style={{ gap: 12 }}>
          <View style={{ marginTop: 4 }}>
            <Text style={styles.sectionTitle}>{t('myVehicles')}</Text>
            <View style={styles.underline} />
          </View>
          {groups.length === 0 ? <Empty text={t('noMaintenances')} /> : null}
          {groups.map((g) => (
            <VehicleCard
              key={g.key}
              g={g}
              onPress={() => router.push({ pathname: '/garage/[car]', params: { car: g.key } })}
            />
          ))}
        </View>

        <View style={styles.tiles}>
          <Tile icon={CalendarPlus} label={t('tileBook')} href="/service" />
          <Tile icon={CalendarDays} label={t('tileAppointments')} href="/account/appointments" />
          <Tile icon={MessageCircleMore} label={t('tileMessages')} href="/messages" badge={unread} />
        </View>
      </ScrollView>
    </View>
  );
}

function Hero() {
  const t = useT(garageMessages);
  return (
    <View style={styles.hero}>
      <Image source={heroCar} style={styles.heroCar} contentFit="cover" contentPosition="left" accessibilityIgnoresInvertColors />
      {/* Плавний перехід від білого тексту до фото авто. */}
      <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0.52" stopColor="#fff" stopOpacity="1" />
            <Stop offset="0.64" stopColor="#fff" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect width="100" height="100" fill="url(#fade)" />
      </Svg>
      <View style={{ flex: 1, padding: 16, justifyContent: 'center', gap: 8, maxWidth: '64%' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <CarFront size={34} color={RED} strokeWidth={2.2} />
          <View>
            <Text style={styles.heroTitle}>
              {t('heroBefore')}
              <Text style={{ color: RED }}>{t('heroAccent')}</Text>
              {t('heroAfter')}
            </Text>
            <View style={[styles.underline, { width: 34, marginTop: 2 }]} />
          </View>
        </View>
        <Text style={styles.heroText}>{t('heroText')}</Text>
      </View>
    </View>
  );
}

function ContactCard() {
  const t = useT(garageMessages);
  return (
    <View style={styles.contact}>
      <View style={styles.phoneCircle}>
        <Phone size={20} color={colors.white} />
      </View>
      <Text style={{ flex: 1, fontSize: 12, lineHeight: 17, color: colors.gray800 }}>{t('contactText')}</Text>
      <View style={styles.vDivider} />
      <View style={{ gap: 6 }}>
        {PHONES.map((p) => (
          <Pressable key={p.href} onPress={() => Linking.openURL(p.href)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Phone size={14} color={RED} />
            <Text style={{ color: RED, fontWeight: '700', fontSize: 13 }}>{p.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function VehicleCard({ g, onPress }: { g: CarGroup; onPress: () => void }) {
  const t = useT(garageMessages);
  const last = g.maintenances[0];
  return (
    <Pressable style={({ pressed }) => [styles.car, pressed && { opacity: 0.9 }]} onPress={onPress}>
      <View style={styles.corner} />
      <CarPhoto uri={g.carImage} label={g.carBrand ?? g.carNumber} />
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={styles.carBrand} numberOfLines={1}>{(g.carBrand || t('myVehicle')).toUpperCase()}</Text>
        <Text style={styles.plate}>{g.carNumber.toUpperCase()}</Text>
        {last ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Meta small icon={<Calendar size={13} color={colors.gray700} />} text={fmtDate(last.performedAt)} />
            <View style={styles.metaDivider} />
            <Meta small icon={<Gauge size={13} color={colors.gray700} />} text={fmtKm(last.mileage)} />
          </View>
        ) : null}
        <Text style={{ fontSize: 12, color: RED, fontWeight: '600' }}>
          {t.plural('maintenances', g.maintenances.length)}
        </Text>
      </View>
      <View style={styles.chev}><ChevronRight size={20} color={RED} /></View>
    </Pressable>
  );
}

function Tile({ icon: I, label, href, badge = 0 }: { icon: Icon; label: string; href: Href; badge?: number }) {
  return (
    <Pressable style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]} onPress={() => router.push(href)} accessibilityRole="button" accessibilityLabel={label.replace('\n', ' ')}>
      <View>
        <I size={30} color={colors.gray900} strokeWidth={1.8} />
        {badge > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.tileText} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', minHeight: 132, backgroundColor: colors.white, borderRadius: radius['2xl'], overflow: 'hidden', ...shadow.card },
  heroCar: { position: 'absolute', top: 0, right: 0, bottom: 0, width: '46%' },
  heroTitle: { fontSize: 26, fontWeight: '800', color: colors.gray900, letterSpacing: -0.5 },
  heroText: { fontSize: 13, lineHeight: 18, fontWeight: '600', color: colors.gray800 },
  underline: { width: 40, height: 4, borderRadius: 2, backgroundColor: RED, marginTop: 4 },
  contact: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff1f2', borderRadius: radius['2xl'], padding: 12, borderWidth: 1, borderColor: colors.red100 },
  phoneCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: RED, alignItems: 'center', justifyContent: 'center' },
  vDivider: { width: 1, alignSelf: 'stretch', backgroundColor: colors.red100 },
  sectionTitle: { fontSize: 22, fontWeight: '800', color: colors.gray900, letterSpacing: -0.3 },
  car: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderRadius: radius['2xl'], paddingVertical: 12, paddingRight: 12, paddingLeft: 10, overflow: 'hidden', ...shadow.card },
  corner: { position: 'absolute', top: -26, left: -26, width: 52, height: 52, backgroundColor: RED, transform: [{ rotate: '45deg' }] },
  carBrand: { fontWeight: '800', fontSize: 16, color: colors.gray900 },
  plate: { fontSize: 15, color: colors.gray700, letterSpacing: 0.5 },
  metaDivider: { width: 1, height: 14, backgroundColor: colors.gray300 },
  chev: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff1f3', alignItems: 'center', justifyContent: 'center' },
  tiles: { flexDirection: 'row', gap: 8, marginTop: 4 },
  tile: { flex: 1, alignItems: 'center', gap: 8, backgroundColor: colors.white, borderRadius: radius['2xl'], paddingTop: 14, paddingBottom: 12, paddingHorizontal: 4, borderBottomWidth: 4, borderBottomColor: RED, ...shadow.card },
  tileText: { fontSize: 12, fontWeight: '700', color: colors.gray900, textAlign: 'center', lineHeight: 15 },
  badge: { position: 'absolute', top: -6, right: -10, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: RED, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.white },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '700' },
});
