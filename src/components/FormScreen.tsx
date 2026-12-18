import type { ComponentType, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow } from '@/lib/theme';
import { RED } from '@/components/garage';
import { Button } from '@/components/ui';

type Icon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

/**
 * Екран-форма в стилі «Mon garage»: біла hero-картка з червоною іконкою,
 * і форма в картці з червоним кутом.
 * Останнє слово заголовка підсвічується червоним («Mon <garage>»).
 */
export function FormScreen({
  icon: I,
  title,
  children,
}: {
  icon?: Icon;
  title?: string;
  children: ReactNode;
}) {
  const words = (title ?? '').trim().split(' ');
  const last = words.pop();
  const head = words.join(' ');

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.appBg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        {title ? (
          <View style={styles.hero}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {I ? (
                <View style={styles.iconCircle}>
                  <I size={26} color={RED} strokeWidth={2.2} />
                </View>
              ) : null}
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>
                  {head ? `${head} ` : null}
                  <Text style={{ color: RED }}>{last}</Text>
                </Text>
                <View style={[styles.underline, { width: 34, marginTop: 2 }]} />
              </View>
            </View>
          </View>
        ) : null}

        <View style={styles.card}>
          <View style={styles.corner} />
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Червона кнопка збереження, як акценти на екрані гаража. */
export function SaveButton({ loading, onPress, title = 'Enregistrer' }: { loading?: boolean; onPress: () => void; title?: string }) {
  return (
    <Button
      title={title}
      variant="brand"
      loading={loading}
      onPress={onPress}
      style={{ backgroundColor: RED, borderColor: RED, marginTop: 4 }}
    />
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.white, borderRadius: radius['2xl'], padding: 16, gap: 10, ...shadow.card },
  iconCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff1f3', alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 26, fontWeight: '800', color: colors.gray900, letterSpacing: -0.5 },
  underline: { width: 40, height: 4, borderRadius: 2, backgroundColor: RED, marginTop: 4 },
  card: { backgroundColor: colors.white, borderRadius: radius['2xl'], padding: 16, paddingTop: 20, gap: 14, overflow: 'hidden', ...shadow.card },
  corner: { position: 'absolute', top: -26, left: -26, width: 52, height: 52, backgroundColor: RED, transform: [{ rotate: '45deg' }] },
});
