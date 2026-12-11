import { useState } from 'react';
import { Stack } from 'expo-router';
import { api } from '@/lib/api';
import { toast } from '@/store/toast';
import { Button, Input, Notice } from '@/components/ui';
import { FormScreen } from '@/components/FormScreen';
import { RequireAuth } from '@/components/RequireAuth';

export default function PasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setError(null);
    if (!password) return setError('Mot de passe requis');
    if (!confirm) return setError('Confirmation du mot de passe requis');
    if (password !== confirm) return setError('Les mots de passe ne correspondent pas');
    setBusy(true);
    try {
      const res = await api<{ message: string }>('/account/password', { method: 'PUT', body: { password, confirmPassword: confirm } });
      toast(res.message || 'Mot de passe mis à jour avec succès');
      setPassword('');
      setConfirm('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur serveur');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Mot de passe' }} />
      <RequireAuth>
        <FormScreen title="Mot de passe" subtitle="Choisissez un nouveau mot de passe">
          <Input label="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
          <Input label="Confirmation" value={confirm} onChangeText={setConfirm} secureTextEntry autoComplete="new-password" />
          {error ? <Notice text={error} /> : null}
          <Button title="Enregistrer" variant="black" loading={busy} onPress={save} />
        </FormScreen>
      </RequireAuth>
    </>
  );
}
