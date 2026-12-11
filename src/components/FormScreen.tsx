import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { colors, radius, shadow } from '@/lib/theme';

export function FormScreen({ title, subtitle, children }: { title?: string; subtitle?: string; children: ReactNode }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.gray50 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: colors.white, borderRadius: radius.xl, padding: 16, gap: 14, ...shadow.card }}>
          {title ? <Text style={{ fontSize: 18, fontWeight: '700' }}>{title}</Text> : null}
          {subtitle ? <Text style={{ color: colors.gray500, marginTop: -8 }}>{subtitle}</Text> : null}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
