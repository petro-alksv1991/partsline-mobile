import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/lib/theme';
import { useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  const t = useT(accountMessages);
  return (
    <View style={styles.wrap}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {steps.map((s, i) => (
          <View key={s} style={[styles.bar, { backgroundColor: i < current ? colors.orange : colors.gray200 }]} />
        ))}
      </View>
      <Text style={styles.text}>
        {t('stepOf', { current, total: steps.length })} — <Text style={{ fontWeight: '600', color: colors.gray900 }}>{steps[current - 1]}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.gray200 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  text: { fontSize: 13, color: colors.gray600 },
});
