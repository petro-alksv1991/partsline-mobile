import { useState } from 'react';
import { Text } from 'react-native';
import { api } from '@/lib/api';
import { colors } from '@/lib/theme';
import { Button, Input, Notice } from '@/components/ui';
import { AuthScreen } from '@/components/AuthScreen';
import { translate, useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';
import { commonMessages } from '@/i18n/messages/common';

export default function Forgot() {
  const t = useT(accountMessages);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(t('emailInvalid'));
    setError(null);
    setLoading(true);
    try {
      await api('/auth/forgot', { body: { email: email.trim() }, auth: false });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(commonMessages, 'serverError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen title={t('resetTitle')}>
      {sent ? (
        <Text style={{ color: colors.gray700, fontSize: 15 }}>{t('resetSent')}</Text>
      ) : (
        <>
          <Input placeholder="email@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" onSubmitEditing={submit} />
          {error ? <Notice text={error} /> : null}
          <Button title={t('send')} variant="black" loading={loading} onPress={submit} />
        </>
      )}
    </AuthScreen>
  );
}
