import { useState } from 'react';
import { Alert, Platform } from 'react-native';
import { router, Stack } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react-native';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Notice, PasswordInput } from '@/components/ui';
import { FormScreen, SaveButton } from '@/components/FormScreen';
import { RequireAuth } from '@/components/RequireAuth';
import { translate, useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';
import { commonMessages } from '@/i18n/messages/common';

/** Видалення акаунта (вимога Google Play / App Store). Сервер: DELETE /api/m/account/me. */
export default function DeleteAccountScreen() {
  const t = useT(accountMessages);
  const qc = useQueryClient();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function confirm(onYes: () => void) {
    if (Platform.OS === 'web') {
      if (window.confirm(`${t('deleteConfirmTitle')}\n${t('deleteConfirmText')}`)) onYes();
      return;
    }
    Alert.alert(t('deleteConfirmTitle'), t('deleteConfirmText'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('deleteButton'), style: 'destructive', onPress: onYes },
    ]);
  }

  async function remove() {
    setBusy(true);
    try {
      const res = await api<{ message?: string }>('/account/me', { method: 'DELETE', body: { password } });
      // Сесії й push-токени сервер уже видалив, тож лише чистимо локальний стан.
      useAuth.getState().signOutLocal();
      qc.clear();
      toast(res.message || translate(accountMessages, 'deleted'));
      router.replace('/account');
    } catch (e) {
      setError(e instanceof Error ? e.message : translate(commonMessages, 'serverError'));
    } finally {
      setBusy(false);
    }
  }

  function submit() {
    setError(null);
    if (!password) return setError(t('passwordRequiredShort'));
    confirm(remove);
  }

  return (
    <>
      <Stack.Screen options={{ title: t('deleteAccount') }} />
      <RequireAuth>
        <FormScreen icon={Trash2} title={t('deleteAccount')} subtitle={t('deleteSubtitle')}>
          <Notice text={t('deletePasswordHint')} />
          <PasswordInput label={t('passwordLabel')} value={password} onChangeText={setPassword} autoComplete="current-password" textContentType="password" />
          {error ? <Notice text={error} /> : null}
          <SaveButton loading={busy} onPress={submit} title={t('deleteButton')} />
        </FormScreen>
      </RequireAuth>
    </>
  );
}
