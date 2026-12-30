import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, X } from 'lucide-react-native';
import { colors, radius } from '@/lib/theme';
import type { AttributeFilter } from '@/lib/types';
import { useT } from '@/i18n';
import { productMessages, type ProductMessageKey } from '@/i18n/messages/product';
import { Button } from './ui';

export type SortOrder = 'none' | 'asc' | 'desc';
const SORTS: { key: SortOrder; label: ProductMessageKey }[] = [
  { key: 'none', label: 'sortDefault' },
  { key: 'asc', label: 'sortPriceAsc' },
  { key: 'desc', label: 'sortPriceDesc' },
];

function Option({ label, count, checked, onPress }: { label: string; count?: number; checked: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.option}>
      <View style={[styles.box, checked && { backgroundColor: colors.orange, borderColor: colors.orange }]}>
        {checked ? <Check size={14} color={colors.white} strokeWidth={3} /> : null}
      </View>
      <Text style={{ flex: 1, fontSize: 15, color: colors.gray900 }}>{label}</Text>
      {count != null ? <Text style={{ color: colors.gray400, fontSize: 13 }}>{count}</Text> : null}
    </Pressable>
  );
}

/** Фільтри категорії: марка, атрибути, сортування (як фільтри CategoryProducts на мобільному сайті). */
export function FilterSheet({
  visible,
  onClose,
  brands,
  brandFilters,
  onToggleBrand,
  filters,
  selectedAttrs,
  onToggleAttr,
  sort,
  onSort,
  onReset,
  total,
}: {
  visible: boolean;
  onClose: () => void;
  brands: string[];
  brandFilters: string[];
  onToggleBrand: (b: string) => void;
  filters: AttributeFilter[];
  selectedAttrs: string[];
  onToggleAttr: (key: string) => void;
  sort: SortOrder;
  onSort: (s: SortOrder) => void;
  onReset: () => void;
  total: number;
}) {
  const t = useT(productMessages);
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.white }}>
        <View style={styles.header}>
          <Text style={{ fontSize: 18, fontWeight: '700' }}>{t('filters')}</Text>
          <Pressable onPress={onClose} hitSlop={10} accessibilityLabel={t('close')}>
            <X size={24} color={colors.gray900} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 24 }}>
          <View>
            <Text style={styles.title}>{t('sort')}</Text>
            <View style={styles.segment}>
              {SORTS.map((s) => (
                <Pressable key={s.key} onPress={() => onSort(s.key)} style={[styles.segItem, sort === s.key && { backgroundColor: colors.orange }]}>
                  <Text style={{ fontSize: 13, fontWeight: '500', color: sort === s.key ? colors.white : colors.gray600 }}>{t(s.label)}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          {brands.length > 0 ? (
            <View>
              <Text style={styles.title}>{t('brand')}</Text>
              {brands.map((b) => (
                <Option key={b} label={b} checked={brandFilters.includes(b)} onPress={() => onToggleBrand(b)} />
              ))}
            </View>
          ) : null}
          {filters.map((f) => (
            <View key={f.slug}>
              <Text style={styles.title}>{f.name}</Text>
              {f.terms.map((term) => {
                const key = `${f.slug}:${term.slug}`;
                return <Option key={key} label={term.name} count={term.count} checked={selectedAttrs.includes(key)} onPress={() => onToggleAttr(key)} />;
              })}
            </View>
          ))}
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Button title={t('clear')} variant="outline" onPress={onReset} style={{ flex: 1 }} />
          <Button title={t.plural('showItems', total)} onPress={onClose} style={{ flex: 2 }} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: colors.gray200 },
  title: { fontSize: 15, fontWeight: '700', marginBottom: 8, color: colors.gray900 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: colors.gray300, alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', borderWidth: 1, borderColor: colors.gray200, borderRadius: radius.xl, padding: 4, gap: 4 },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.md },
  footer: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.gray200 },
});
