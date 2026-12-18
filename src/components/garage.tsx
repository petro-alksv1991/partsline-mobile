import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { CalendarDays, Check, ChevronDown, ChevronUp, Gauge } from 'lucide-react-native';
import { imageSource } from '@/lib/config';
import { colors, radius, shadow } from '@/lib/theme';
import type { Maintenance } from '@/lib/types';
import { ImageViewer } from '@/components/Gallery';
import { useT } from '@/i18n';
import { garageMessages } from '@/i18n/messages/garage';

export const RED = '#e30613';

type Cat = Maintenance['works'][number]['categories'][number];
export type CatNode = { id: number; name: string; imageUrl: string | null };
export type CarGroup = { key: string; carNumber: string; carBrand: string | null; carImage: string | null; maintenances: Maintenance[] };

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
    const image = m.carImages?.[0] ?? null;
    if (g) {
      g.maintenances.push(m);
      if (!g.carBrand && m.carBrand) g.carBrand = m.carBrand;
      if (!g.carImage && image) g.carImage = image;
    } else map.set(key, { key, carNumber: m.carNumber, carBrand: m.carBrand, carImage: image, maintenances: [m] });
  }
  return [...map.values()].map((g) => ({ ...g, maintenances: [...g.maintenances].sort((a, b) => +new Date(b.performedAt) - +new Date(a.performedAt)) }));
}

/** Фото авто з бекенду; якщо фото немає або воно не завантажилось — нічого не показуємо. */
export function CarPhoto({ uri, label }: { uri: string | null; label?: string }) {
  const [failed, setFailed] = useState(false);
  const source = imageSource(uri, 112);
  if (!source || failed) return null;
  return (
    <Image
      source={source}
      style={styles.carPhoto}
      contentFit="contain"
      onError={() => setFailed(true)}
      accessibilityLabel={label}
    />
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
type Extra = { id: number; groupId: number | null; parts: string[]; inter: string[]; images: { url: string }[] };

/** Групує категорії всіх робіт візиту за головною категорією, без дублікатів. */
function visitGroups(m: Maintenance): WorkGroup[] {
  const map = new Map<number, WorkGroup>();
  for (const g of groupCats(m.works.flatMap((w) => w.categories))) {
    const cur = map.get(g.parent.id);
    if (!cur) map.set(g.parent.id, { parent: g.parent, children: [...g.children] });
    else for (const c of g.children) if (!cur.children.some((x) => x.id === c.id)) cur.children.push(c);
  }
  return [...map.values()];
}

/**
 * Картка візиту. Згорнута — дата, пробіг і назви головних категорій (кожна з нового рядка).
 * Розгорнута — блок на кожну головну категорію: зображення (якщо є) і підкатегорії з галочками.
 */
export function MaintenanceCard({ m }: { m: Maintenance }) {
  const t = useT(garageMessages);
  const [open, setOpen] = useState(false);
  const [viewer, setViewer] = useState<{ images: { url: string }[]; index: number } | null>(null);
  const groups = visitGroups(m);
  const Chevron = open ? ChevronUp : ChevronDown;

  // Коментар і матеріали з опису кожної роботи — під її головною категорією
  // (за першою категорією роботи). Роботи без категорій — окремо, після блоків категорій.
  const extras: Extra[] = m.works
    .map((w) => {
      const parts = lines(w.description).filter(isPartLine);
      const inter = w.categories.length ? lines(w.description).filter((l) => !isPartLine(l)) : interventionLines(w.description);
      const first = w.categories[0];
      const groupId = first ? (first.parent?.id ?? first.id) : null;
      return { id: w.id, groupId, parts, inter, images: w.images.map((url) => ({ url })) };
    })
    .filter((e) => e.parts.length || e.inter.length || e.images.length);
  const groupIds = new Set(groups.map((g) => g.parent.id));
  const loose = extras.filter((e) => e.groupId == null || !groupIds.has(e.groupId));

  const renderExtras = (list: Extra[]) => {
    const comments = list.flatMap((e) => e.inter.map((l, i) => ({ key: `${e.id}-${i}`, text: l })));
    const parts = list.flatMap((e) => e.parts.map((l, i) => ({ key: `${e.id}-${i}`, text: l })));
    const images = list.flatMap((e) => e.images);
    if (!comments.length && !parts.length && !images.length) return null;
    return (
      <View style={styles.extras}>
        {comments.length ? (
          <View style={styles.comment}>
            <Text style={styles.commentLabel}>{t('mechanicComment')}</Text>
            {comments.map((c) => <Text key={c.key} style={styles.note}>{c.text}</Text>)}
          </View>
        ) : null}
        {parts.length || images.length ? (
          <View style={styles.materials}>
            <Text style={styles.commentLabel}>{t('materialsUsed')}</Text>
            {parts.map((c) => <Text key={c.key} style={styles.material}>{c.text}</Text>)}
            {images.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {images.map((img, i) => (
                  <Pressable key={i} onPress={() => setViewer({ images, index: i })}>
                    <Image source={imageSource(img.url, 72)} style={styles.photo} contentFit="cover" accessibilityLabel={t('materialPhoto')} />
                  </Pressable>
                ))}
              </ScrollView>
            ) : null}
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View style={[styles.card, open && styles.cardOpen]}>
      <Pressable onPress={() => setOpen((v) => !v)} style={{ gap: 8 }} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <View style={styles.headRow}>
          <View style={styles.headItem}>
            <CalendarDays size={18} color={RED} />
            <Text style={styles.headText}>{fmtDate(m.performedAt)}</Text>
          </View>
          <View style={styles.headDivider} />
          <View style={[styles.headItem, { flex: 1 }]}>
            <Gauge size={18} color={RED} />
            <Text style={[styles.headText, { flexShrink: 1 }]} numberOfLines={1}>{fmtKm(m.mileage)}</Text>
          </View>
          <Chevron size={22} color={RED} strokeWidth={2.4} />
        </View>
        {!open && groups.length ? (
          <View style={{ gap: 2 }}>
            {groups.map((g) => <Text key={g.parent.id} style={styles.summary}>{g.parent.name}</Text>)}
          </View>
        ) : null}
      </Pressable>

      {open ? (
        <View style={{ gap: 12, marginTop: 14 }}>
          {groups.map((g) => {
            const items = g.children.length ? g.children : [g.parent];
            return (
              <View key={g.parent.id} style={styles.group}>
                <View style={styles.groupHead}>
                  <Text style={styles.groupName}>{g.parent.name}</Text>
                  <CheckDot size={24} />
                </View>
                <View style={styles.groupBody}>
                  {g.parent.imageUrl ? (
                    <View style={styles.groupImgBox}>
                      <Image source={imageSource(g.parent.imageUrl, 160)} style={StyleSheet.absoluteFill} contentFit="contain" accessibilityLabel={g.parent.name} />
                    </View>
                  ) : null}
                  <View style={{ flex: 1, gap: 10, justifyContent: 'center' }}>
                    {items.map((c) => (
                      <View key={c.id} style={styles.item}>
                        <CheckDot size={20} />
                        <Text style={styles.itemName}>{c.name}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                {renderExtras(extras.filter((e) => e.groupId === g.parent.id))}
              </View>
            );
          })}

          {renderExtras(loose)}
        </View>
      ) : null}
      <ImageViewer images={viewer?.images ?? []} index={viewer?.index ?? null} onClose={() => setViewer(null)} />
    </View>
  );
}

/** Зелене коло з білою галочкою. */
function CheckDot({ size }: { size: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' }}>
      <Check size={size * 0.62} color={colors.white} strokeWidth={3.5} />
    </View>
  );
}

const GREEN = '#22a447';

const styles = StyleSheet.create({
  /** Широке фото авто без фону, як на макеті «Mes véhicules». */
  carPhoto: { width: 112, height: 64, marginLeft: 4, borderRadius: radius.md },
  card: { backgroundColor: colors.white, borderRadius: radius['2xl'], borderWidth: 1.5, borderColor: 'transparent', padding: 16, ...shadow.card },
  cardOpen: { borderColor: RED },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headDivider: { width: 1.5, height: 24, backgroundColor: colors.gray300 },
  headText: { fontSize: 16, fontWeight: '800', color: colors.gray900 },
  summary: { fontSize: 15, lineHeight: 21, fontWeight: '600', color: colors.gray900 },
  group: { borderRadius: radius.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.gray100, overflow: 'hidden' },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.gray100, paddingHorizontal: 12, paddingVertical: 10 },
  groupName: { flex: 1, fontSize: 17, fontWeight: '800', color: colors.gray900 },
  groupBody: { flexDirection: 'row', gap: 12, padding: 12 },
  groupImgBox: { width: '42%', aspectRatio: 4 / 3, borderRadius: radius.lg, backgroundColor: colors.white, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemName: { flex: 1, fontSize: 14, lineHeight: 19, color: colors.gray900 },
  note: { fontSize: 14, lineHeight: 20, color: colors.gray700 },
  extras: { gap: 8, paddingHorizontal: 12, paddingBottom: 12 },
  comment: { backgroundColor: colors.gray100, borderRadius: radius.lg, padding: 12, gap: 6 },
  commentLabel: { fontSize: 15, fontWeight: '800', color: colors.gray900 },
  materials: { backgroundColor: colors.gray100, borderRadius: radius.lg, padding: 12, gap: 6 },
  material: { fontSize: 16, fontWeight: '800', color: colors.gray900 },
  photo: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.white },
});
