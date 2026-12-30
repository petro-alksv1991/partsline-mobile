import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { colors } from '@/lib/theme';
import { useT } from '@/i18n';
import { garageMessages } from '@/i18n/messages/garage';

export const INFO_LINKS = [
  { href: '/info/about', label: 'linkAbout' },
  { href: '/info/livraison', label: 'linkDelivery' },
  { href: '/info/retours', label: 'linkReturns' },
  { href: '/contact', label: 'linkContact' },
  { href: '/info/careers', label: 'linkCareers' },
] as const;

export function InfoLinks() {
  const t = useT(garageMessages);
  return (
    <View style={styles.box}>
      {INFO_LINKS.map((l) => (
        <Pressable key={l.href} onPress={() => router.push(l.href as any)} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
          <Text style={styles.text}>{t(l.label)}</Text>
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
