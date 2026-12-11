import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/lib/theme';

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <View style={styles.wrap}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {steps.map((s, i) => (
          <View key={s} style={[styles.bar, { backgroundColor: i < current ? colors.orange : colors.gray200 }]} />
        ))}
      </View>
      <Text style={styles.text}>
        Étape {current} sur {steps.length} — <Text style={{ fontWeight: '600', color: colors.gray900 }}>{steps[current - 1]}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.gray200 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  text: { fontSize: 13, color: colors.gray600 },
});
