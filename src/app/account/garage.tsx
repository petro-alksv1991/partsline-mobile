import { useMemo, useState } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { Calendar, ChevronDown, ChevronRight, ChevronUp, Gauge, Phone, Wrench } from 'lucide-react-native';
import { api } from '@/lib/api';
import { imageUrl } from '@/lib/config';
import { colors, radius, shadow } from '@/lib/theme';
import type { Maintenance } from '@/lib/types';
import { Button, Empty, ErrorView, Loading } from '@/components/ui';
import { ImageViewer } from '@/components/Gallery';
import { RequireAuth } from '@/components/RequireAuth';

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
    <>
      <Stack.Screen options={{ title: 'Mon garage' }} />
      <RequireAuth>
        <GarageContent />
      </RequireAuth>
    </>
  );
}

function GarageContent() {
  const q = useQuery({ queryKey: ['garage'], queryFn: () => api<{ maintenances: Maintenance[] }>('/account/garage') });
  const groups = useMemo(() => groupByCar(q.data?.maintenances ?? []), [q.data]);
  const [openCar, setOpenCar] = useState<string | null>(null);

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={(q.error as Error).message || 'Erreur serveur'} onRetry={q.refetch} />;

  return (
    <ScrollView style={{ backgroundColor: colors.gray50 }} contentContainerStyle={{ padding: 16, gap: 12 }} refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}>
      <Image source={require('@/assets/images/garage/AUTO_CLUB_FR_logo.jpg')} style={styles.banner} contentFit="contain" accessibilityLabel="Auto Club FR, nos partenaires pour la réparation et l'entretien automobile" />
      <Button title="Prendre rendez-vous" variant="brand" icon={<Calendar size={18} color={colors.white} />} onPress={() => router.push('/service')} />
      {groups.length === 0 ? <Empty text="Aucun entretien enregistré pour le moment." /> : null}
      {groups.map((g) => {
        const expanded = openCar === g.key || groups.length === 1;
        const Icon = expanded ? ChevronUp : ChevronRight;
        return (
          <View key={g.key} style={{ gap: 10 }}>
            <Pressable style={styles.car} onPress={() => setOpenCar(expanded ? null : g.key)}>
              <View style={styles.corner} />
              <View style={{ flex: 1, gap: 6, paddingLeft: 28 }}>
                <Text style={{ fontWeight: '700', fontSize: 15 }}>{[g.carBrand, g.carNumber].filter(Boolean).join(' - ').toUpperCase()}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Wrench size={14} color={colors.brandRed} />
                  <Text style={{ color: colors.brandRed, fontWeight: '500' }}>
                    {g.maintenances.length} {g.maintenances.length > 1 ? 'entretiens' : 'entretien'}
                  </Text>
                </View>
              </View>
              <View style={styles.chev}><Icon size={20} color={colors.brandRed} /></View>
            </Pressable>
            {expanded ? g.maintenances.map((m) => <Visit key={m.id} m={m} />) : null}
          </View>
        );
      })}
      <View style={styles.contact}>
        <Text style={{ color: colors.gray700 }}>Pour prendre rendez-vous, veuillez nous contacter :</Text>
        {PHONES.map((p) => (
          <Pressable key={p.href} onPress={() => Linking.openURL(p.href)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Phone size={16} color={colors.brandRed} />
            <Text style={{ color: colors.brandRed, fontWeight: '600', fontSize: 15 }}>{p.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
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
                  <Image source={{ uri: imageUrl(img.url) }} style={styles.photo} contentFit="cover" accessibilityLabel="Photo d'entretien" />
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

function Meta({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      {icon}
      <Text style={{ fontSize: 13, color: colors.gray700, fontWeight: '500' }}>{text}</Text>
    </View>
  );
}

function CatLine({ c, parent }: { c: Node; parent?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: parent ? 0 : 16 }}>
      {c.imageUrl ? <Image source={{ uri: imageUrl(c.imageUrl) }} style={{ width: 32, height: 32 }} contentFit="contain" /> : null}
      <Text style={{ fontSize: 14, fontWeight: parent ? '600' : '500', color: colors.gray900, flex: 1 }}>{c.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { width: '100%', aspectRatio: 1962 / 801, borderRadius: radius.lg, backgroundColor: colors.white },
  car: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 14, paddingRight: 12, paddingLeft: 16, overflow: 'hidden', ...shadow.card },
  corner: { position: 'absolute', top: -20, left: -20, width: 50, height: 50, backgroundColor: '#F53236', transform: [{ rotate: '45deg' }] },
  chev: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff1f3', alignItems: 'center', justifyContent: 'center' },
  visit: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.red100, ...shadow.card },
  tag: { fontSize: 12, color: colors.brandRed, backgroundColor: colors.red50, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  work: { gap: 8, borderTopWidth: 1, borderTopColor: colors.gray100, paddingTop: 10 },
  photo: { width: 84, height: 84, borderRadius: radius.md, backgroundColor: colors.gray100 },
  contact: { backgroundColor: colors.white, borderRadius: radius.xl, padding: 16, gap: 10, ...shadow.card },
});
