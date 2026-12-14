import { useMemo, useState, type ComponentType, type ReactNode } from 'react';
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
  ChevronDown,
  ChevronRight,
  Gauge,
  MessageCircleMore,
  Phone,
} from 'lucide-react-native';
import { api } from '@/lib/api';
import { imageSource } from '@/lib/config';
import { vehicleBrandLogoUrl } from '@/lib/product';
import { useUnreadMessages } from '@/lib/messages';
import { colors, radius, shadow } from '@/lib/theme';
import type { Maintenance } from '@/lib/types';
import { Empty, ErrorView, Loading } from '@/components/ui';
import { ImageViewer } from '@/components/Gallery';
import { RequireAuth } from '@/components/RequireAuth';

type Icon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const RED = '#e30613';
const heroCar = require('@/assets/images/garage/hero-car.jpg');

const PHONES = [
  { href: 'tel:+33780400612', label: '+33 7 80 40 06 12' },
  { href: 'tel:+33666049553', label: '+33 6 66 04 95 53' },
];

type Cat = Maintenance['works'][number]['categories'][number];
type Node = { id: number; name: string; imageUrl: string | null };
type CarGroup = { key: string; carNumber: string; carBrand: string | null; maintenances: Maintenance[] };

const lines = (d: string) => d.split('\n').map((l) => l.trim()).filter(Boolean);
const isPartLine = (l: string) => /^(référence|reference|garantie|ref\.?)\s*:/i.test(l);
const interventionLines = (d: string) => {
  const l = lines(d).filter((x) => !isPartLine(x));
  return l.length ? l : lines(d);
};
const fmtDate = (v: string) => {
  const d = new Date(v);
  return `${String(d.getUTCDate()).padStart(2, '0')}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${d.getUTCFullYear()}`;
};
const fmtKm = (m: number) => `${String(m).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} km`;
const node = (c: Cat | Node): Node => ({ id: c.id, name: c.name, imageUrl: c.imageUrl });

function groupCats(cats: Cat[]) {
  const map = new Map<number, { parent: Node; children: Node[] }>();
  for (const c of cats) {
    const parent = c.parent ?? node(c);
    const g = map.get(parent.id);
    if (!g) map.set(parent.id, { parent, children: c.parent ? [node(c)] : [] });
    else if (c.parent) g.children.push(node(c));
  }
  return [...map.values()];
}

function parentCats(m: Maintenance) {
  const seen = new Set<number>();
  const out: Node[] = [];
  for (const w of m.works) for (const c of w.categories) {
    const p = c.parent ?? node(c);
    if (!seen.has(p.id)) { seen.add(p.id); out.push(p); }
  }
  return out;
}

function groupByCar(ms: Maintenance[]): CarGroup[] {
  const map = new Map<string, CarGroup>();
  for (const m of ms) {
    const key = m.carNumber.trim().toUpperCase();
    const g = map.get(key);
    if (g) { g.maintenances.push(m); if (!g.carBrand && m.carBrand) g.carBrand = m.carBrand; }
    else map.set(key, { key, carNumber: m.carNumber, carBrand: m.carBrand, maintenances: [m] });
  }
  return [...map.values()].map((g) => ({ ...g, maintenances: [...g.maintenances].sort((a, b) => +new Date(b.performedAt) - +new Date(a.performedAt)) }));
}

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
  const [openCar, setOpenCar] = useState<string | null>(null);
  const unread = useUnreadMessages();

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={(q.error as Error).message || 'Erreur serveur'} onRetry={q.refetch} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.gray50 }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}>
        <Hero />
        <ContactCard />

        <View style={{ gap: 12 }}>
          <View style={{ marginTop: 4 }}>
            <Text style={styles.sectionTitle}>Mes véhicules</Text>
            <View style={styles.underline} />
          </View>
          {groups.length === 0 ? <Empty text="Aucun entretien enregistré pour le moment." /> : null}
          {groups.map((g) => {
            const expanded = openCar === g.key || groups.length === 1;
            return (
              <View key={g.key} style={{ gap: 10 }}>
                <VehicleCard g={g} expanded={expanded} onPress={() => setOpenCar(expanded ? null : g.key)} />
                {expanded ? g.maintenances.map((m) => <Visit key={m.id} m={m} />) : null}
              </View>
            );
          })}
        </View>

        <View style={styles.tiles}>
          <Tile icon={CalendarPlus} label={'Prendre\nrendez-vous'} href="/service" />
          <Tile icon={CalendarDays} label={'Historique\ndes rendez-vous'} href="/account/appointments" />
          <Tile icon={MessageCircleMore} label="Messages" href="/messages" badge={unread} />
        </View>
      </ScrollView>
    </View>
  );
}

function Hero() {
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
              Mon <Text style={{ color: RED }}>garage</Text>
            </Text>
            <View style={[styles.underline, { width: 34, marginTop: 2 }]} />
          </View>
        </View>
        <Text style={styles.heroText}>Gérez vos véhicules, entretiens et historiques de travaux</Text>
      </View>
    </View>
  );
}

function ContactCard() {
  return (
    <View style={styles.contact}>
      <View style={styles.phoneCircle}>
        <Phone size={20} color={colors.white} />
      </View>
      <Text style={{ flex: 1, fontSize: 12, lineHeight: 17, color: colors.gray800 }}>Pour prendre rendez-vous, et demandes de devis :</Text>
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

function VehicleCard({ g, expanded, onPress }: { g: CarGroup; expanded: boolean; onPress: () => void }) {
  const last = g.maintenances[0];
  const Chevron = expanded ? ChevronDown : ChevronRight;
  return (
    <Pressable style={({ pressed }) => [styles.car, pressed && { opacity: 0.9 }]} onPress={onPress}>
      <View style={styles.corner} />
      <BrandLogo brand={g.carBrand} />
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={styles.carBrand} numberOfLines={1}>{(g.carBrand || 'Mon véhicule').toUpperCase()}</Text>
        <Text style={styles.plate}>{g.carNumber.toUpperCase()}</Text>
        {last ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Meta small icon={<Calendar size={13} color={colors.gray700} />} text={fmtDate(last.performedAt)} />
            <View style={styles.metaDivider} />
            <Meta small icon={<Gauge size={13} color={colors.gray700} />} text={fmtKm(last.mileage)} />
          </View>
        ) : null}
        <Text style={{ fontSize: 12, color: RED, fontWeight: '600' }}>
          {g.maintenances.length} {g.maintenances.length > 1 ? 'entretiens' : 'entretien'}
        </Text>
      </View>
      <View style={styles.chev}><Chevron size={20} color={RED} /></View>
    </Pressable>
  );
}

/** Логотип марки авто; якщо марка невідома або логотип не завантажився — іконка авто. */
function BrandLogo({ brand }: { brand: string | null }) {
  const src = vehicleBrandLogoUrl(brand);
  const [failed, setFailed] = useState(false);
  return (
    <View style={styles.logoBox}>
      {src && !failed ? (
        <Image source={{ uri: src }} style={styles.logo} contentFit="contain" onError={() => setFailed(true)} accessibilityLabel={brand ?? undefined} />
      ) : (
        <CarFront size={30} color={colors.gray400} strokeWidth={1.6} />
      )}
    </View>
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

function Visit({ m }: { m: Maintenance }) {
  const [open, setOpen] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const images = m.works.flatMap((w) => w.images).map((url) => ({ url }));
  const parents = parentCats(m);
  return (
    <View style={styles.visit}>
      <Pressable onPress={() => setOpen((v) => !v)} style={{ padding: 14, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Meta icon={<Calendar size={14} color={colors.gray500} />} text={fmtDate(m.performedAt)} />
          <Meta icon={<Gauge size={14} color={colors.gray500} />} text={fmtKm(m.mileage)} />
          <View style={{ flex: 1 }} />
          <ChevronDown size={18} color={colors.gray400} style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }} />
        </View>
        {parents.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {parents.map((p) => (
              <Text key={p.id} style={styles.tag}>{p.name}</Text>
            ))}
          </View>
        ) : null}
      </Pressable>
      {open ? (
        <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 12 }}>
          {m.works.map((w) => {
            const parts = lines(w.description).filter(isPartLine);
            const inter = interventionLines(w.description);
            if (!w.categories.length && !inter.length && !parts.length) return null;
            return (
              <View key={w.id} style={styles.work}>
                {groupCats(w.categories).map((g) => (
                  <View key={g.parent.id} style={{ gap: 4 }}>
                    <CatLine c={g.parent} parent />
                    {g.children.map((c) => <CatLine key={c.id} c={c} />)}
                  </View>
                ))}
                {inter.map((l, i) => (
                  <Text key={i} style={{ fontSize: 14, color: colors.gray700 }}>• {l}</Text>
                ))}
                {parts.length ? (
                  <View style={{ gap: 2 }}>
                    {parts.map((l, i) => <Text key={i} style={{ fontSize: 13, color: colors.gray500 }}>{l}</Text>)}
                  </View>
                ) : null}
              </View>
            );
          })}
          {images.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {images.map((img, i) => (
                <Pressable key={i} onPress={() => setViewer(i)}>
                  <Image source={imageSource(img.url, 84)} style={styles.photo} contentFit="cover" accessibilityLabel="Photo d'entretien" />
                </Pressable>
              ))}
            </ScrollView>
          ) : null}
        </View>
      ) : null}
      <ImageViewer images={images} index={viewer} onClose={() => setViewer(null)} />
    </View>
  );
}

function Meta({ icon, text, small }: { icon: ReactNode; text: string; small?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: small ? 4 : 5 }}>
      {icon}
      <Text style={{ fontSize: small ? 12 : 13, color: colors.gray700, fontWeight: '500' }}>{text}</Text>
    </View>
  );
}

function CatLine({ c, parent }: { c: Node; parent?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: parent ? 0 : 16 }}>
      {c.imageUrl ? <Image source={imageSource(c.imageUrl, 32)} style={{ width: 32, height: 32 }} contentFit="contain" /> : null}
      <Text style={{ fontSize: 14, fontWeight: parent ? '600' : '500', color: colors.gray900, flex: 1 }}>{c.name}</Text>
    </View>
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
  logoBox: { width: 64, height: 64, marginLeft: 8, borderRadius: 32, backgroundColor: colors.gray50, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 44, height: 44 },
  carBrand: { fontWeight: '800', fontSize: 16, color: colors.gray900 },
  plate: { fontSize: 15, color: colors.gray700, letterSpacing: 0.5 },
  metaDivider: { width: 1, height: 14, backgroundColor: colors.gray300 },
  chev: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff1f3', alignItems: 'center', justifyContent: 'center' },
  tiles: { flexDirection: 'row', gap: 8, marginTop: 4 },
  tile: { flex: 1, alignItems: 'center', gap: 8, backgroundColor: colors.white, borderRadius: radius['2xl'], paddingTop: 14, paddingBottom: 12, paddingHorizontal: 4, borderBottomWidth: 4, borderBottomColor: RED, ...shadow.card },
  tileText: { fontSize: 12, fontWeight: '700', color: colors.gray900, textAlign: 'center', lineHeight: 15 },
  badge: { position: 'absolute', top: -6, right: -10, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: RED, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.white },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '700' },
  visit: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.red100, ...shadow.card },
  tag: { fontSize: 12, color: colors.brandRed, backgroundColor: colors.red50, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  work: { gap: 8, borderTopWidth: 1, borderTopColor: colors.gray100, paddingTop: 10 },
  photo: { width: 84, height: 84, borderRadius: radius.md, backgroundColor: colors.gray100 },
});
