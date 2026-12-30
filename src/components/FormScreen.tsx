import type { ComponentType, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow } from '@/lib/theme';
import { RED } from '@/components/garage';
import { Button } from '@/components/ui';
import { useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';

type Icon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

/**
 * Екран-форма: одна біла картка із заголовком (червона іконка + назва),
 * необов'язковим підписом, полями та червоною кнопкою збереження.
 */
export function FormScreen({ icon: I, title, subtitle, children }: { icon?: Icon; title?: string; subtitle?: string; children: ReactNode }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.appBg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          {title ? (
            <View style={styles.head}>
              {I ? <I size={26} color={RED} strokeWidth={1.9} /> : null}
              <Text style={styles.title}>{title}</Text>
            </View>
          ) : null}
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Червона кнопка збереження, як акценти на екрані гаража. */
export function SaveButton({ loading, onPress, title }: { loading?: boolean; onPress: () => void; title?: string }) {
  const t = useT(accountMessages);
  return (
    <Button
      title={title ?? t('save')}
      variant="brand"
      loading={loading}
      onPress={onPress}
      style={{ backgroundColor: RED, borderColor: RED, marginTop: 6, height: 50 }}
    />
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius['2xl'], padding: 16, paddingTop: 18, gap: 14, ...shadow.card },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 2 },
  title: { flex: 1, fontSize: 21, fontWeight: '700', color: colors.gray900 },
  subtitle: { fontSize: 14, color: colors.gray600, marginTop: -4 },
});
