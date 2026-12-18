import type React from 'react';
import { useState, type ReactNode, type Ref } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { colors, radius } from '@/lib/theme';
import { useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';
import { commonMessages } from '@/i18n/messages/common';

type Variant = 'orange' | 'black' | 'outline' | 'outlineOrange' | 'ghost' | 'danger' | 'blue' | 'brand';

const VARIANTS: Record<Variant, { bg: string; fg: string; border?: string }> = {
  orange: { bg: colors.orange, fg: colors.white },
  black: { bg: colors.black, fg: colors.white },
  blue: { bg: colors.blue600, fg: colors.white },
  outline: { bg: colors.white, fg: colors.gray900, border: colors.gray300 },
  outlineOrange: { bg: colors.white, fg: colors.orange, border: colors.orange },
  ghost: { bg: 'transparent', fg: colors.gray700 },
  danger: { bg: colors.red600, fg: colors.white },
  brand: { bg: colors.brandRed, fg: colors.white },
};

export function Button({
  title,
  onPress,
  variant = 'orange',
  icon,
  loading,
  disabled,
  style,
  textStyle,
  size = 'md',
  uppercase,
  testID,
}: {
  title?: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  size?: 'sm' | 'md' | 'lg';
  uppercase?: boolean;
  testID?: string;
}) {
  const v = VARIANTS[variant];
  const height = size === 'sm' ? 36 : size === 'lg' ? 52 : 46;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: v.bg,
          borderColor: v.border ?? v.bg,
          borderWidth: v.border ? 1 : 0,
          height,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon}
          {title ? (
            <Text
              numberOfLines={1}
              style={[
                styles.buttonText,
                { color: v.fg, fontSize: size === 'sm' ? 13 : 15 },
                uppercase && { textTransform: 'uppercase', letterSpacing: 0.3 },
                textStyle,
              ]}>
              {title}
            </Text>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

export function Input({ label, error, prefix, suffix, style, ref, ...props }: TextInputProps & { label?: string; error?: string | null; prefix?: string; suffix?: ReactNode; ref?: Ref<React.ComponentRef<typeof TextInput>> }) {
    return (
      <View style={{ gap: 6 }}>
        {label ? <Text style={styles.label}>{label}</Text> : null}
        <View style={[styles.inputWrap, error ? { borderColor: colors.red600 } : null]}>
          {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
          <TextInput
            ref={ref}
            placeholderTextColor={colors.gray400}
            style={[styles.input, style]}
            {...props}
          />
          {suffix}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
}

/** Поле пароля з кнопкою «око» для показу/приховування введеного пароля. */
export function PasswordInput(props: Omit<React.ComponentProps<typeof Input>, 'secureTextEntry' | 'suffix'>) {
  const t = useT(accountMessages);
  const [visible, setVisible] = useState(false);
  const I = visible ? EyeOff : Eye;
  return (
    <Input
      {...props}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      suffix={
        <Pressable
          onPress={() => setVisible((v) => !v)}
          hitSlop={8}
          style={styles.eye}
          accessibilityRole="button"
          accessibilityLabel={visible ? t('hidePassword') : t('showPassword')}>
          <I size={20} color={colors.gray500} />
        </Pressable>
      }
    />
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Loading({ label }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.orange} size="large" />
      {label ? <Text style={styles.muted}>{label}</Text> : null}
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const t = useT(accountMessages);
  const tc = useT(commonMessages);
  return (
    <View style={styles.center}>
      <Text style={[styles.muted, { color: colors.red600, textAlign: 'center' }]}>
        {message || `${tc('connectionError')}.`}
      </Text>
      {onRetry ? <Button title={t('retry')} variant="outline" size="sm" onPress={onRetry} style={{ marginTop: 12 }} /> : null}
    </View>
  );
}

export function Empty({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <View style={styles.center}>
      <Text style={[styles.muted, { textAlign: 'center' }]}>{text}</Text>
      {children}
    </View>
  );
}

export function Notice({ text, tone = 'error' }: { text: string; tone?: 'error' | 'success' | 'info' | 'warning' }) {
  const palette = {
    error: { bg: colors.red50, fg: colors.red700 },
    success: { bg: colors.green50, fg: colors.green700 },
    info: { bg: colors.blue50, fg: colors.blue700 },
    warning: { bg: colors.amber50, fg: colors.amber700 },
  }[tone];
  return (
    <View style={{ backgroundColor: palette.bg, borderRadius: radius.md, padding: 12 }}>
      <Text style={{ color: palette.fg, fontSize: 14 }}>{text}</Text>
    </View>
  );
}

export function Pill({ text, bg, fg, icon, style }: { text: string; bg: string; fg: string; icon?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }, style]}>
      {icon}
      <Text style={{ color: fg, fontSize: 13, fontWeight: '500', flexShrink: 1 }}>{text}</Text>
    </View>
  );
}

export function Row({ children, style, gap = 8 }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function PressRow(props: PressableProps & { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const { style, children, ...rest } = props;
  return (
    <Pressable {...rest} style={({ pressed }) => [style, pressed && { backgroundColor: colors.gray50 }]}>
      {children}
    </Pressable>
  );
}

export function SectionTitle({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.sectionTitle, style]}>{children}</Text>;
}

export const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.lg,
    paddingHorizontal: 16,
  },
  buttonText: { fontWeight: '600' },
  label: { fontSize: 14, fontWeight: '500', color: colors.gray800 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: radius.xl,
    backgroundColor: colors.white,
    minHeight: 46,
  },
  prefix: { paddingLeft: 12, fontSize: 16, color: colors.gray700 },
  eye: { paddingHorizontal: 12, alignSelf: 'stretch', justifyContent: 'center' },
  input: { flex: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.gray900 },
  error: { color: colors.red600, fontSize: 13 },
  card: { borderWidth: 1, borderColor: colors.gray200, borderRadius: radius['2xl'], backgroundColor: colors.white, padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10, minHeight: 160 },
  muted: { color: colors.gray500, fontSize: 15 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  sectionTitle: { fontSize: 22, fontWeight: '600', color: colors.gray900 },
});
