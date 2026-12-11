import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { colors } from '@/lib/theme';

export const INFO_LINKS = [
  { href: '/info/about', label: 'Qui Sommes Nous' },
  { href: '/info/livraison', label: 'Informations Livraison' },
  { href: '/info/retours', label: 'Retours et Garantie' },
  { href: '/contact', label: 'Contact' },
  { href: '/info/careers', label: 'Carrière' },
] as const;

export function InfoLinks() {
  return (
    <View style={styles.box}>
      {INFO_LINKS.map((l) => (
        <Pressable key={l.href} onPress={() => router.push(l.href as any)} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
          <Text style={styles.text}>{l.label}</Text>
          <ChevronRight size={18} color={colors.gray500} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.black, paddingHorizontal: 16, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  text: { color: colors.white, fontSize: 15 },
});
