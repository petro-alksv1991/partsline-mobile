import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MailCheck } from 'lucide-react-native';
import { api } from '@/lib/api';
import { colors } from '@/lib/theme';
import { Button, Input, Notice, PasswordInput } from '@/components/ui';
import { AuthScreen } from '@/components/AuthScreen';

type Errors = { email?: string; password?: string; phone?: string };

export default function Register() {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function submit() {
    setError(null);
    const digits = phone.replace(/\D/g, '');
    const fullPhone = `+33${digits}`;
    const e: Errors = {};
    if (!email.trim()) e.email = "L'adresse e-mail est requise";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Adresse e-mail invalide';
    if (!digits) e.phone = 'Le numéro de téléphone est requis';
    else if (!/^\+33[0-9]{9}$/.test(fullPhone)) e.phone = 'Format de numéro de téléphone invalide (ex: +33xxxxxxxxx)';
    if (password.length < 8) e.password = 'Le mot de passe doit contenir au moins 8 caractères';
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await api('/auth/register', {
        auth: false,
        body: {
          email: email.trim(),
          password,
          phone: fullPhone,
          ...(firstName.trim() ? { firstName: firstName.trim() } : {}),
          ...(lastName.trim() ? { lastName: lastName.trim() } : {}),
        },
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'inscription");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <AuthScreen title="Inscription">
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
          <MailCheck size={56} color={colors.green700} />
          <Text style={{ textAlign: 'center', color: colors.gray600, fontSize: 15 }}>
            Un e-mail de confirmation d’inscription a été envoyé à votre adresse électronique.
          </Text>
        </View>
        <Button title="Se connecter" variant="black" onPress={() => router.replace('/auth/login')} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Inscription">
      <Input label="E-mail" placeholder="email@example.com" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Input placeholder="Prénom (optionnel)" value={firstName} onChangeText={setFirstName} autoComplete="given-name" />
        </View>
        <View style={{ flex: 1 }}>
          <Input placeholder="Nom (optionnel)" value={lastName} onChangeText={setLastName} autoComplete="family-name" />
        </View>
      </View>
      <Input label="Téléphone" prefix="+33" placeholder="xxxxxxxxx" value={phone} onChangeText={(v) => setPhone(v.replace(/[^\d\s]/g, '').slice(0, 12))} error={errors.phone} keyboardType="phone-pad" maxLength={12} />
      <PasswordInput label="Mot de passe" placeholder="Mot de passe" value={password} onChangeText={setPassword} error={errors.password} autoComplete="new-password" textContentType="newPassword" />
      {error ? <Notice text={error} /> : null}
      <Button title={loading ? 'Inscription…' : "S'inscrire"} variant="black" loading={loading} onPress={submit} />
      <Pressable onPress={() => router.replace('/auth/login')}>
        <Text style={{ color: colors.gray600, textAlign: 'center' }}>
          Vous avez déjà un compte? <Text style={{ color: colors.blue600 }}>Se connecter</Text>
        </Text>
      </Pressable>
    </AuthScreen>
  );
}
