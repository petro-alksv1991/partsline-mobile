import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { CalendarDays, CarFront, Check, ChevronDown, ChevronUp, CircleCheck, Gauge } from 'lucide-react-native';
import { imageSource } from '@/lib/config';
import { vehicleBrandLogoUrl } from '@/lib/product';
import { colors, radius, shadow } from '@/lib/theme';
import type { Maintenance } from '@/lib/types';
import { ImageViewer } from '@/components/Gallery';

export const RED = '#e30613';
/** Назва СТО, що виконує обслуговування. */
const GARAGE_NAME = 'AUTO CLUB FR';

type Cat = Maintenance['works'][number]['categories'][number];
export type CatNode = { id: number; name: string; imageUrl: string | null };
export type CarGroup = { key: string; carNumber: string; carBrand: string | null; maintenances: Maintenance[] };

const lines = (d: string) => d.split('\n').map((l) => l.trim()).filter(Boolean);
const isPartLine = (l: string) => /^(référence|reference|garantie|ref\.?)\s*:/i.test(l);
const interventionLines = (d: string) => {
  const l = lines(d).filter((x) => !isPartLine(x));
  return l.length ? l : lines(d);
};
export const fmtDate = (v: string) => {
  const d = new Date(v);
  return `${String(d.getUTCDate()).padStart(2, '0')}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${d.getUTCFullYear()}`;
};
export const fmtKm = (m: number) => `${String(m).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} km`;
const node = (c: Cat | CatNode): CatNode => ({ id: c.id, name: c.name, imageUrl: c.imageUrl });

/** Ключ авто: номер без пробілів по краях і у верхньому регістрі. */
export const carKey = (carNumber: string) => carNumber.trim().toUpperCase();

function groupCats(cats: Cat[]) {
  const map = new Map<number, { parent: CatNode; children: CatNode[] }>();
  for (const c of cats) {
    const parent = c.parent ?? node(c);
    const g = map.get(parent.id);
    if (!g) map.set(parent.id, { parent, children: c.parent ? [node(c)] : [] });
    else if (c.parent) g.children.push(node(c));
  }
  return [...map.values()];
}

export function groupByCar(ms: Maintenance[]): CarGroup[] {
  const map = new Map<string, CarGroup>();
  for (const m of ms) {
    const key = carKey(m.carNumber);
    const g = map.get(key);
    if (g) { g.maintenances.push(m); if (!g.carBrand && m.carBrand) g.carBrand = m.carBrand; }
    else map.set(key, { key, carNumber: m.carNumber, carBrand: m.carBrand, maintenances: [m] });
  }
  return [...map.values()].map((g) => ({ ...g, maintenances: [...g.maintenances].sort((a, b) => +new Date(b.performedAt) - +new Date(a.performedAt)) }));
}

/** Логотип марки авто; якщо марка невідома або логотип не завантажився — іконка авто. */
export function BrandLogo({ brand }: { brand: string | null }) {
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

export function Meta({ icon, text, small }: { icon: ReactNode; text: string; small?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: small ? 4 : 5 }}>
      {icon}
      <Text style={{ fontSize: small ? 12 : 13, color: colors.gray700, fontWeight: '500' }}>{text}</Text>
    </View>
  );
}

type WorkGroup = { parent: CatNode; children: CatNode[] };

/** Картка візиту: шапка з датою та пробігом і перелік робіт за категоріями (згортається). */
export function MaintenanceCard({ m }: { m: Maintenance }) {
  const [open, setOpen] = useState(false);
  const [viewer, setViewer] = useState<{ images: { url: string }[]; index: number } | null>(null);
  const works = m.works.filter((w) => w.categories.length || w.description.trim() || w.images.length);
  return (
    <View style={styles.card}>
      <Pressable onPress={() => setOpen((v) => !v)} style={{ gap: 8 }} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <View style={styles.headRow}>
          <View style={styles.headItem}>
            <CalendarDays size={20} color={RED} />
            <Text style={styles.headText}>{fmtDate(m.performedAt)}</Text>
          </View>
          <View style={styles.headItem}>
            <Gauge size={20} color={RED} />
            <Text style={styles.headText}>{fmtKm(m.mileage)}</Text>
            {open ? <ChevronUp size={20} color={RED} /> : <ChevronDown size={20} color={RED} />}
          </View>
        </View>
        <View style={styles.headRow}>
          <Text style={styles.company} numberOfLines={1}>{GARAGE_NAME}</Text>
          <View style={styles.headItem}>
            <CircleCheck size={16} color={colors.green700} />
            <Text style={styles.status}>Entretien terminé</Text>
          </View>
        </View>
      </Pressable>

      {open
        ? works.map((w) => {
            const groups: WorkGroup[] = groupCats(w.categories);
            const parts = lines(w.description).filter(isPartLine);
            const inter = w.categories.length ? lines(w.description).filter((l) => !isPartLine(l)) : interventionLines(w.description);
            const images = w.images.map((url) => ({ url }));
            const extras = (
              <>
                {inter.map((l, i) => (
                  <Text key={`i${i}`} style={styles.note}>{l}</Text>
                ))}
                {parts.length || images.length ? (
                  <View style={styles.materials}>
                    <Text style={styles.label}>Matériaux utilisés</Text>
                    {parts.map((l, i) => <Text key={i} style={styles.material}>{l}</Text>)}
                    {images.length ? (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                        {images.map((img, i) => (
                          <Pressable key={i} onPress={() => setViewer({ images, index: i })}>
                            <Image source={imageSource(img.url, 72)} style={styles.photo} contentFit="cover" accessibilityLabel="Photo du matériel" />
                          </Pressable>
                        ))}
                      </ScrollView>
                    ) : null}
                  </View>
                ) : null}
              </>
            );
            if (!groups.length) return <View key={w.id} style={styles.section}><View style={styles.block}>{extras}</View></View>;
            return groups.map((g, gi) => (
              <View key={`${w.id}-${g.parent.id}`} style={styles.section}>
                <View style={styles.catHead}>
                  <View style={styles.catImgBox}>
                    {g.parent.imageUrl ? <Image source={imageSource(g.parent.imageUrl, 52)} style={styles.catImg} contentFit="contain" /> : null}
                  </View>
                  <Text style={styles.catName}>{g.parent.name}</Text>
                </View>
                <View style={styles.block}>
                  <Text style={styles.label}>Travaux effectués :</Text>
                  {(g.children.length ? g.children : [g.parent]).map((c) => (
                    <View key={c.id} style={styles.item}>
                      <View style={styles.itemImgBox}>
                        {c.imageUrl ? <Image source={imageSource(c.imageUrl, 44)} style={styles.itemImg} contentFit="contain" /> : null}
                      </View>
                      <Text style={styles.itemName}>{c.name}</Text>
                      <View style={styles.check}><Check size={13} color={colors.white} strokeWidth={3.5} /></View>
                    </View>
                  ))}
                  {gi === groups.length - 1 ? extras : null}
                </View>
              </View>
            ));
          })
        : null}
      <ImageViewer images={viewer?.images ?? []} index={viewer?.index ?? null} onClose={() => setViewer(null)} />
    </View>
  );
}

const GREEN = '#22a447';

const styles = StyleSheet.create({
  logoBox: { width: 64, height: 64, marginLeft: 8, borderRadius: 32, backgroundColor: colors.gray50, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 44, height: 44 },
  card: { backgroundColor: colors.white, borderRadius: radius['2xl'], borderWidth: 1, borderColor: colors.gray200, padding: 16, ...shadow.card },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  headItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headText: { fontSize: 18, fontWeight: '800', color: colors.gray900 },
  company: { flex: 1, fontSize: 13, fontWeight: '500', color: colors.gray600, letterSpacing: 0.3 },
  status: { fontSize: 13, fontWeight: '600', color: colors.green700 },
  section: { borderTopWidth: 1, borderTopColor: colors.gray200, marginTop: 14, paddingTop: 14, gap: 12 },
  catHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  catImgBox: { width: 52, height: 52, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.gray200, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  catImg: { width: 44, height: 44 },
  catName: { flex: 1, fontSize: 17, fontWeight: '800', color: colors.gray900 },
  block: { marginLeft: 20, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: colors.gray200, gap: 10 },
  label: { fontSize: 13, fontWeight: '500', color: colors.gray500 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemImgBox: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.gray200, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  itemImg: { width: 32, height: 32 },
  itemName: { flex: 1, fontSize: 15, color: colors.gray900 },
  check: { width: 20, height: 20, borderRadius: 10, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
  note: { fontSize: 14, color: colors.gray700 },
  materials: { backgroundColor: colors.gray100, borderRadius: radius.lg, padding: 12, gap: 6 },
  material: { fontSize: 16, fontWeight: '800', color: colors.gray900 },
  photo: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.white },
});
