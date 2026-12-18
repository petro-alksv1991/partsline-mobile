import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import { colors } from '@/lib/theme';
import { useAuth, type User } from '@/store/auth';
import { Button, Input, Notice, PasswordInput } from '@/components/ui';
import { AuthScreen } from '@/components/AuthScreen';

export default function Login() {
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
    if (!email.trim()) e.email = "L'adresse e-mail est requise";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Adresse e-mail invalide';
    if (!password) e.password = 'Le mot de passe est requis';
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
        setError('Veuillez confirmer votre adresse e-mail avant de vous connecter. Consultez votre boîte de réception.');
      } else if (err instanceof ApiError && err.status === 401) {
        setError('E-mail ou mot de passe incorrect');
      } else {
        setError(err instanceof Error ? err.message : 'Erreur serveur');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen title="Connexion">
      <Input label="E-mail" placeholder="email@example.com" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
      <PasswordInput label="Mot de passe" placeholder="Mot de passe" value={password} onChangeText={setPassword} error={errors.password} autoComplete="current-password" textContentType="password" onSubmitEditing={submit} />
      <Pressable onPress={() => router.push('/auth/forgot')}>
        <Text style={{ color: colors.blue600 }}>Mot de passe oublié ?</Text>
      </Pressable>
      {error ? <Notice text={error} /> : null}
      <Button title="Se connecter" variant="black" loading={loading} onPress={submit} />
      <View style={{ height: 1, backgroundColor: colors.gray200, marginVertical: 4 }} />
      <Button title="S'inscrire" variant="outline" onPress={() => router.replace('/auth/register')} />
    </AuthScreen>
  );
}
