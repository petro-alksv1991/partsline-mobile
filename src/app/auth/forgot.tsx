import { useState } from 'react';
import { Text } from 'react-native';
import { api } from '@/lib/api';
import { colors } from '@/lib/theme';
import { Button, Input, Notice } from '@/components/ui';
import { AuthScreen } from '@/components/AuthScreen';

export default function Forgot() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Adresse e-mail invalide');
    setError(null);
    setLoading(true);
    try {
      await api('/auth/forgot', { body: { email: email.trim() }, auth: false });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur serveur');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen title="Réinitialisation du mot de passe">
      {sent ? (
        <Text style={{ color: colors.gray700, fontSize: 15 }}>Si l’e-mail existe, nous avons envoyé un message 😇</Text>
      ) : (
        <>
          <Input placeholder="email@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" onSubmitEditing={submit} />
          {error ? <Notice text={error} /> : null}
          <Button title="Envoyer" variant="black" loading={loading} onPress={submit} />
        </>
      )}
    </AuthScreen>
  );
}
