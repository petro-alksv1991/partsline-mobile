import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MailCheck } from 'lucide-react-native';
import { api } from '@/lib/api';
import { colors } from '@/lib/theme';
import { Button, Input, Notice, PasswordInput } from '@/components/ui';
import { AuthScreen } from '@/components/AuthScreen';
import { useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';
import { commonMessages } from '@/i18n/messages/common';

type Errors = { email?: string; password?: string; phone?: string };

export default function Register() {
  const t = useT(accountMessages);
  const tc = useT(commonMessages);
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
    if (!email.trim()) e.email = t('emailRequired');
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = t('emailInvalid');
    if (!digits) e.phone = t('phoneRequired');
    else if (!/^\+33[0-9]{9}$/.test(fullPhone)) e.phone = t('phoneInvalid');
    if (password.length < 8) e.password = t('passwordMin');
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
      setError(err instanceof Error ? err.message : t('registerError'));
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <AuthScreen title={tc('titleRegister')}>
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
          <MailCheck size={56} color={colors.green700} />
          <Text style={{ textAlign: 'center', color: colors.gray600, fontSize: 15 }}>
            {t('registerSent')}
          </Text>
        </View>
        <Button title={t('signIn')} variant="black" onPress={() => router.replace('/auth/login')} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title={tc('titleRegister')}>
      <Input label={t('emailLabel')} placeholder="email@example.com" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Input placeholder={t('firstNameOptional')} value={firstName} onChangeText={setFirstName} autoComplete="given-name" />
        </View>
        <View style={{ flex: 1 }}>
          <Input placeholder={t('lastNameOptional')} value={lastName} onChangeText={setLastName} autoComplete="family-name" />
        </View>
      </View>
      <Input label={t('phoneLabel')} prefix="+33" placeholder="xxxxxxxxx" value={phone} onChangeText={(v) => setPhone(v.replace(/[^\d\s]/g, '').slice(0, 12))} error={errors.phone} keyboardType="phone-pad" maxLength={12} />
      <PasswordInput label={t('passwordLabel')} placeholder={t('passwordPlaceholder')} value={password} onChangeText={setPassword} error={errors.password} autoComplete="new-password" textContentType="newPassword" />
      {error ? <Notice text={error} /> : null}
      <Button title={loading ? t('signingUp') : t('signUp')} variant="black" loading={loading} onPress={submit} />
      <Pressable onPress={() => router.replace('/auth/login')}>
        <Text style={{ color: colors.gray600, textAlign: 'center' }}>
          {t('haveAccount')} <Text style={{ color: colors.blue600 }}>{t('signIn')}</Text>
        </Text>
      </Pressable>
    </AuthScreen>
  );
}
