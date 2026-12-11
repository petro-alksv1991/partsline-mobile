import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { colors } from '@/lib/theme';

const SHORTCUTS = [
  { label: 'Moteur', slug: 'moteur', icon: require('@/assets/images/category-shortcuts/moteur.png') },
  { label: 'Freinage', slug: 'freinage', icon: require('@/assets/images/category-shortcuts/freinage.png') },
  { label: 'Suspension', slug: 'suspension', icon: require('@/assets/images/category-shortcuts/suspension.png') },
  { label: 'Embrayage', slug: 'embrayage-bote-de-vitesse', icon: require('@/assets/images/category-shortcuts/embrayage.png') },
  { label: 'Filtres', slug: 'filtration', icon: require('@/assets/images/category-shortcuts/filtres.png') },
  { label: 'Huiles', slug: 'lubrifiants', icon: require('@/assets/images/category-shortcuts/huiles.png') },
  { label: 'Électricité', slug: 'electricit', icon: require('@/assets/images/category-shortcuts/electricite.png') },
];

/** Сім чорних плиток-категорій над банером (як components/home/category-shortcuts.tsx). */
export function CategoryShortcuts() {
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
            {s.label}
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
