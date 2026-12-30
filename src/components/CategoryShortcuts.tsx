import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { colors } from '@/lib/theme';
import { useT } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';

const SHORTCUTS: { label: 'shortcutEngine' | 'shortcutBrakes' | 'shortcutSuspension' | 'shortcutClutch' | 'shortcutFilters' | 'shortcutOils' | 'shortcutElectrical'; slug: string; icon: number }[] = [
  { label: 'shortcutEngine', slug: 'moteur', icon: require('@/assets/images/category-shortcuts/moteur.png') },
  { label: 'shortcutBrakes', slug: 'freinage', icon: require('@/assets/images/category-shortcuts/freinage.png') },
  { label: 'shortcutSuspension', slug: 'suspension', icon: require('@/assets/images/category-shortcuts/suspension.png') },
  { label: 'shortcutClutch', slug: 'embrayage-bote-de-vitesse', icon: require('@/assets/images/category-shortcuts/embrayage.png') },
  { label: 'shortcutFilters', slug: 'filtration', icon: require('@/assets/images/category-shortcuts/filtres.png') },
  { label: 'shortcutOils', slug: 'lubrifiants', icon: require('@/assets/images/category-shortcuts/huiles.png') },
  { label: 'shortcutElectrical', slug: 'electricit', icon: require('@/assets/images/category-shortcuts/electricite.png') },
];

/** Сім чорних плиток-категорій над банером (як components/home/category-shortcuts.tsx). */
export function CategoryShortcuts() {
  const t = useT(shopMessages);
  return (
    <View style={styles.row}>
      {SHORTCUTS.map((s) => (
        <Pressable
          key={s.slug}
          onPress={() => router.push({ pathname: '/category/[slug]', params: { slug: s.slug } })}
          style={({ pressed }) => [styles.tile, pressed && { backgroundColor: '#262626' }]}>
          <View style={styles.iconBox}>
            <Image source={s.icon} style={StyleSheet.absoluteFill} contentFit="contain" />
          </View>
          <Text numberOfLines={1} adjustsFontSizeToFit style={styles.label}>
            {t(s.label)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4, paddingHorizontal: 4, paddingTop: 12 },
  tile: { flex: 1, aspectRatio: 3 / 4, backgroundColor: colors.neutral950, borderRadius: 8, padding: 2, alignItems: 'center', overflow: 'hidden' },
  iconBox: { flex: 1, width: '100%' },
  label: { color: colors.white, fontSize: 9, fontWeight: '500', marginBottom: 3, letterSpacing: -0.3 },
});
