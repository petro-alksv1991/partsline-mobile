import { StyleSheet, Text, View } from 'react-native';
import { Package, RotateCcw, ShieldCheck, Truck } from 'lucide-react-native';
import { formatPrice } from '@/lib/format';
import { colors, radius } from '@/lib/theme';
import { useT } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';

/** Підсумок кошика (як components/cart/Totals.tsx). */
export function Totals({ net, delivery, deliveryLabel }: { net: number; delivery: number; deliveryLabel?: string }) {
  const t = useT(shopMessages);
  return (
    <View style={styles.box}>
      <Row label={t('subtotal')} value={formatPrice(net)} />
      <Text style={styles.vat}>{t('vatIncluded')}</Text>
      <Row label={deliveryLabel ?? t('shippingFrance')} value={formatPrice(delivery)} />
      <View style={styles.sep} />
      <Row label={t('total')} value={formatPrice(+net.toFixed(2) + delivery)} bold />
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
  const t = useT(shopMessages);
  const items = [
    { icon: Truck, title: t('trustFastTitle'), text: t('trustFastText') },
    { icon: RotateCcw, title: t('trustReturnsTitle'), text: t('trustReturnsText') },
    { icon: ShieldCheck, title: t('trustNoDefectsTitle'), text: t('trustNoDefectsText') },
  ];
  return (
    <View style={[styles.box, { gap: 14 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Package size={18} color={colors.gray900} />
        <Text style={{ fontSize: 16, fontWeight: '600' }}>{t('trustTitle')}</Text>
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
