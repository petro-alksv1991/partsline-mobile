import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ChevronDown, Search, X } from 'lucide-react-native';
import { colors, radius } from '@/lib/theme';
import { useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';

export type PickerOption = { value: number | string; label: string; sublabel?: string; group?: string };

/** Список-вибір на весь екран із пошуком (замість <select> сайту). */
export function PickerField({
  placeholder,
  value,
  options,
  onChange,
  disabled,
  loading,
  title,
}: {
  placeholder: string;
  value: number | string | null;
  options: PickerOption[];
  onChange: (v: number | string) => void;
  disabled?: boolean;
  loading?: boolean;
  title?: string;
}) {
  const t = useT(accountMessages);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const insets = useSafeAreaInsets();
  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((o) => `${o.label} ${o.sublabel ?? ''}`.toLowerCase().includes(needle));
  }, [q, options]);

  return (
    <>
      <Pressable
        disabled={disabled || loading}
        onPress={() => {
          setQ('');
          setOpen(true);
        }}
        style={[styles.field, (disabled || loading) && { opacity: 0.4 }]}>
        <Text numberOfLines={1} style={[styles.fieldText, !selected && { color: colors.gray500 }]}>
          {loading ? t('loading') : selected ? selected.label : placeholder}
        </Text>
        <ChevronDown size={18} color={colors.gray500} />
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)} presentationStyle="pageSheet">
        <View style={[styles.sheet, { paddingTop: insets.top > 20 ? 12 : 16 }]}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{title ?? placeholder}</Text>
            <Pressable hitSlop={10} onPress={() => setOpen(false)} accessibilityLabel={t('close')}>
              <X size={24} color={colors.gray900} />
            </Pressable>
          </View>
          <View style={styles.search}>
            <Search size={18} color={colors.gray400} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder={t('search')}
              placeholderTextColor={colors.gray400}
              style={{ flex: 1, fontSize: 16, paddingVertical: 8, color: colors.gray900 }}
              autoCorrect={false}
            />
          </View>
          <FlatList
            data={filtered}
            keyExtractor={(o) => String(o.value)}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
            initialNumToRender={30}
            renderItem={({ item, index }) => {
              const showGroup = item.group && (index === 0 || filtered[index - 1].group !== item.group);
              const active = item.value === value;
              return (
                <View>
                  {showGroup ? <Text style={styles.group}>{item.group}</Text> : null}
                  <Pressable
                    onPress={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [styles.option, pressed && { backgroundColor: colors.gray50 }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.optionText, active && { color: colors.orange, fontWeight: '600' }]}>{item.label}</Text>
                      {item.sublabel ? <Text style={styles.sub}>{item.sublabel}</Text> : null}
                    </View>
                    {active ? <Check size={18} color={colors.orange} /> : null}
                  </Pressable>
                </View>
              );
            }}
            ListEmptyComponent={<Text style={[styles.sub, { padding: 20, textAlign: 'center' }]}>{t('noResults')}</Text>}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: radius.xl,
    paddingHorizontal: 12,
    height: 46,
    backgroundColor: colors.white,
  },
  fieldText: { fontSize: 15, color: colors.gray900, flex: 1, marginRight: 8 },
  sheet: { flex: 1, backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.gray900 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    borderRadius: radius.xl,
    backgroundColor: colors.gray100,
  },
  group: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6, fontSize: 12, fontWeight: '700', color: colors.gray500, textTransform: 'uppercase' },
  option: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray200 },
  optionText: { fontSize: 16, color: colors.gray900 },
  sub: { fontSize: 13, color: colors.gray500, marginTop: 2 },
});
