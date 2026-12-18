import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import { colors } from '@/lib/theme';
import { useAuth, type User } from '@/store/auth';
import { Button, Input, Notice, PasswordInput } from '@/components/ui';
import { AuthScreen } from '@/components/AuthScreen';
import { translate, useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';
import { commonMessages } from '@/i18n/messages/common';

export default function Login() {
  const t = useT(accountMessages);
  const tc = useT(commonMessages);
  const signIn = useAuth((s) => s.signIn);
  const qc = useQueryClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError(null);
    const e: typeof errors = {};
    if (!email.trim()) e.email = t('emailRequired');
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = t('emailInvalid');
    if (!password) e.password = t('passwordRequired');
    setErrors(e);
    if (e.email || e.password) return;
    setLoading(true);
    try {
      const res = await api<{ token: string; user: User }>('/auth/login', { body: { email: email.trim(), password }, auth: false });
      await signIn(res.token, res.user);
      qc.invalidateQueries();
      if (router.canGoBack()) router.back();
      else router.replace('/account');
    } catch (err) {
      if (err instanceof ApiError && (err.data as { code?: string } | null)?.code === 'EmailNotVerified') {
        setError(translate(accountMessages, 'emailNotVerified'));
      } else if (err instanceof ApiError && err.status === 401) {
        setError(translate(accountMessages, 'wrongCredentials'));
      } else {
        setError(err instanceof Error ? err.message : translate(commonMessages, 'serverError'));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen title={tc('titleLogin')}>
      <Input label={t('emailLabel')} placeholder="email@example.com" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
      <PasswordInput label={t('passwordLabel')} placeholder={t('passwordPlaceholder')} value={password} onChangeText={setPassword} error={errors.password} autoComplete="current-password" textContentType="password" onSubmitEditing={submit} />
      <Pressable onPress={() => router.push('/auth/forgot')}>
        <Text style={{ color: colors.blue600 }}>{t('forgotLink')}</Text>
      </Pressable>
      {error ? <Notice text={error} /> : null}
      <Button title={t('signIn')} variant="black" loading={loading} onPress={submit} />
      <View style={{ height: 1, backgroundColor: colors.gray200, marginVertical: 4 }} />
      <Button title={t('signUp')} variant="outline" onPress={() => router.replace('/auth/register')} />
    </AuthScreen>
  );
}
