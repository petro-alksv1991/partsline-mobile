import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import * as Clipboard from 'expo-clipboard';
import { Check, CircleCheck, Copy, Package, Truck } from 'lucide-react-native';
import { colors } from '@/lib/theme';
import { stockQty } from '@/lib/format';
import { PRODUCT_SIDE_IMAGES, PRODUCT_SIDE_LABELS_FR } from '@/lib/product';
import { Pill } from './ui';

/** Як components/category/InStock.tsx (варіант row для мобільного списку). */
export function InStock({ quantityStock, quantityStore }: { quantityStock: number; quantityStore: number }) {
  if (quantityStock <= 0 && quantityStore <= 0) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
      {quantityStock > 0 && (
        <Pill
          text={`Entrepôt de transit: ${stockQty(quantityStock)}`}
          bg={colors.sky50}
          fg={colors.sky700}
          icon={<Truck size={15} color={colors.sky700} />}
        />
      )}
      {quantityStore > 0 && (
        <Pill
          text={`En stock: ${stockQty(quantityStore)}`}
          bg={colors.green50}
          fg={colors.green700}
          icon={<CircleCheck size={15} color={colors.green700} />}
        />
      )}
    </View>
  );
}

/** Бейджі складу на сторінці товару (як app/product/[slug]/page.tsx). */
export function ProductStock({ quantityStock, quantityStore }: { quantityStock: number; quantityStore: number }) {
  if (quantityStock === 0 && quantityStore === 0) return <MadeToOrder />;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {quantityStore > 0 && (
        <Pill
          text={`En stock à Gonesse : ${stockQty(quantityStore)}`}
          bg={colors.green100}
          fg={colors.green800}
          icon={<CircleCheck size={14} color={colors.green800} />}
        />
      )}
      {quantityStock > 0 && (
        <Pill
          text={`Entrepôt partenaire : ${stockQty(quantityStock)}`}
          bg={colors.cyan50}
          fg={colors.cyan700}
          icon={<Package size={14} color={colors.cyan700} />}
        />
      )}
    </View>
  );
}

export function MadeToOrder() {
  return (
    <View style={{ marginTop: 6, gap: 4, alignItems: 'flex-start' }}>
      <Pill text="Fabriqué sur commande." bg={colors.red100} fg={colors.red800} />
      <Text style={{ color: colors.red800, fontSize: 13, paddingHorizontal: 2 }}>Livraison sous 5 à 10 jours.</Text>
    </View>
  );
}

/** Іконка сторони встановлення (як ProductSideIcon labeled). */
export function SideIcon({ side, height = 44 }: { side?: string | null; height?: number }) {
  if (!side || !PRODUCT_SIDE_IMAGES[side]) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
      <Image source={PRODUCT_SIDE_IMAGES[side]} style={{ height, width: (height * 72) / 108 }} contentFit="contain" />
      <View>
        <Text style={{ fontSize: 13, color: colors.gray500 }}>Côté</Text>
        <Text style={{ fontSize: 14, fontWeight: '500', color: colors.gray900 }}>{PRODUCT_SIDE_LABELS_FR[side]}</Text>
      </View>
    </View>
  );
}

export function CopyButton({ value, color = colors.gray500 }: { value: string; color?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Pressable
      hitSlop={10}
      accessibilityLabel="Copier"
      onPress={async () => {
        await Clipboard.setStringAsync(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}>
      {copied ? <Check size={16} color={color} strokeWidth={2.5} /> : <Copy size={16} color={color} />}
    </Pressable>
  );
}

export const productStyles = StyleSheet.create({
  photoMissing: { fontSize: 10, color: colors.gray400, textAlign: 'center' },
});
