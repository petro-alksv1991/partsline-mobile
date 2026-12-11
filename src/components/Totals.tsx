import { StyleSheet, Text, View } from 'react-native';
import { Package, RotateCcw, ShieldCheck, Truck } from 'lucide-react-native';
import { formatPrice } from '@/lib/format';
import { colors, radius } from '@/lib/theme';

/** Підсумок кошика (як components/cart/Totals.tsx). */
export function Totals({ net, delivery, deliveryLabel = 'Frais de port (livraison en France)' }: { net: number; delivery: number; deliveryLabel?: string }) {
  return (
    <View style={styles.box}>
      <Row label="Sous-total" value={formatPrice(net)} />
      <Text style={styles.vat}>TVA de 20% incluse</Text>
      <Row label={deliveryLabel} value={formatPrice(delivery)} />
      <View style={styles.sep} />
      <Row label="Total" value={formatPrice(+net.toFixed(2) + delivery)} bold />
    </View>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.value, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

/** «Achats fiables» (components/cart/TrustBox.tsx). */
export function TrustBox() {
  const items = [
    { icon: Truck, title: 'Livraison rapide', text: 'Nos entrepôts fonctionnent 24 h sur 24, 7 j sur 7 — expédition possible dans les 8 h suivant la commande.' },
    { icon: RotateCcw, title: 'Retours des articles', text: 'Retour possible dans les 30 jours sans justification.' },
    { icon: ShieldCheck, title: 'Sans défauts', text: 'Les produits que nous vous livrons sont exempts de défauts.' },
  ];
  return (
    <View style={[styles.box, { gap: 14 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Package size={18} color={colors.gray900} />
        <Text style={{ fontSize: 16, fontWeight: '600' }}>Achats fiables</Text>
      </View>
      {items.map(({ icon: Icon, title, text }) => (
        <View key={title} style={{ flexDirection: 'row', gap: 10 }}>
          <Icon size={20} color={colors.orange} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '600', fontSize: 14 }}>{title}</Text>
            <Text style={{ color: colors.gray600, fontSize: 13, marginTop: 2, lineHeight: 18 }}>{text}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderColor: colors.gray200, borderRadius: radius['2xl'], padding: 16, gap: 8, backgroundColor: colors.white },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { fontSize: 14, color: colors.gray600, flex: 1 },
  value: { fontSize: 14, color: colors.gray900 },
  bold: { fontSize: 17, fontWeight: '700', color: colors.gray900 },
  vat: { fontSize: 12, color: colors.gray500, marginTop: -4 },
  sep: { height: 1, backgroundColor: colors.gray200, marginVertical: 4 },
});
