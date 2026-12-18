import { useState } from 'react';
import { Stack } from 'expo-router';
import { api } from '@/lib/api';
import { toast } from '@/store/toast';
import { KeyRound } from 'lucide-react-native';
import { Notice, PasswordInput } from '@/components/ui';
import { FormScreen, SaveButton } from '@/components/FormScreen';
import { RequireAuth } from '@/components/RequireAuth';
import { translate, useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';
import { commonMessages } from '@/i18n/messages/common';

export default function PasswordScreen() {
  const t = useT(accountMessages);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setError(null);
    if (!password) return setError(t('passwordRequiredShort'));
    if (!confirm) return setError(t('confirmRequired'));
    if (password !== confirm) return setError(t('passwordsMismatch'));
    setBusy(true);
    try {
      const res = await api<{ message: string }>('/account/password', { method: 'PUT', body: { password, confirmPassword: confirm } });
      toast(res.message || translate(accountMessages, 'passwordUpdated'));
      setPassword('');
      setConfirm('');
    } catch (e) {
      setError(e instanceof Error ? e.message : translate(commonMessages, 'serverError'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: t('passwordTitle') }} />
      <RequireAuth>
        <FormScreen icon={KeyRound} title={t('passwordTitle')} subtitle={t('passwordSubtitle')}>
          <PasswordInput label={t('passwordLabel')} value={password} onChangeText={setPassword} autoComplete="new-password" textContentType="newPassword" />
          <PasswordInput label={t('confirmLabel')} value={confirm} onChangeText={setConfirm} autoComplete="new-password" />
          {error ? <Notice text={error} /> : null}
          <SaveButton loading={busy} onPress={save} />
        </FormScreen>
      </RequireAuth>
    </>
  );
}
