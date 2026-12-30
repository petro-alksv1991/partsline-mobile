import { useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View, type HostInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ChevronDown, Globe } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { LANGUAGES, useLang, useT } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';
import { colors, radius, shadow } from '@/lib/theme';

/** Кнопка мови в шапці («FR ▾») зі списком мов, що випадає під нею праворуч. */
export function LanguageSwitcher() {
  const t = useT(commonMessages);
  const lang = useLang((s) => s.lang);
  const setLang = useLang((s) => s.setLang);
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(0);
  const anchor = useRef<HostInstance>(null);
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  const show = () => {
    anchor.current?.measureInWindow((_x, y, _w, h) => {
      setTop((y || insets.top) + h + 6);
      setOpen(true);
    });
  };

  return (
    <>
      <Pressable
        ref={anchor}
        onPress={show}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`${t('language')}: ${current.name}`}
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}>
        <Globe size={15} color={colors.gray700} />
        <Text style={styles.buttonText}>{current.short}</Text>
        <ChevronDown size={14} color={colors.gray600} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel={t('language')}>
          <View style={[styles.menu, { top }]}>
            {LANGUAGES.map((l) => {
              const active = l.code === lang;
              return (
                <Pressable
                  key={l.code}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    if (!active && Platform.OS !== 'web') Haptics.selectionAsync();
                    setLang(l.code);
                    setOpen(false);
                  }}
                  style={({ pressed }) => [styles.item, pressed && { backgroundColor: colors.gray100 }]}>
                  <Text style={[styles.itemShort, active && styles.active]}>{l.short}</Text>
                  <Text style={[styles.itemName, active && styles.active]}>{l.name}</Text>
                  {active ? <Check size={16} color={colors.brandRed} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 30,
    paddingHorizontal: 8,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderWidth: 1,
    borderColor: colors.headerBgBorder,
  },
  buttonText: { fontSize: 13, fontWeight: '700', color: colors.gray900 },
  menu: {
    position: 'absolute',
    right: 12,
    minWidth: 190,
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    paddingVertical: 6,
    ...shadow.card,
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 8,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 11 },
  itemShort: { width: 24, fontSize: 13, fontWeight: '700', color: colors.gray500 },
  itemName: { flex: 1, fontSize: 15, color: colors.gray900 },
  active: { color: colors.brandRed, fontWeight: '700' },
});
