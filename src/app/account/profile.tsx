import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Address } from '@/lib/types';
import { useAuth, type User } from '@/store/auth';
import { toast } from '@/store/toast';
import { UserRound } from 'lucide-react-native';
import { ErrorView, Input, Loading, Notice } from '@/components/ui';
import { FormScreen, SaveButton } from '@/components/FormScreen';
import { RequireAuth } from '@/components/RequireAuth';
import { translate, useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';
import { commonMessages } from '@/i18n/messages/common';

type Me = { user: User; address: Address | null };

export default function Profile() {
  const t = useT(accountMessages);
  return (
    <>
      <Stack.Screen options={{ title: t('myProfile') }} />
      <RequireAuth>
        <ProfileForm />
      </RequireAuth>
    </>
  );
}

function ProfileForm() {
  const t = useT(accountMessages);
  const qc = useQueryClient();
  const setUser = useAuth((s) => s.setUser);
  const q = useQuery({ queryKey: ['me'], queryFn: () => api<Me>('/account/me') });
  const [f, setF] = useState({ email: '', phone: '', firstName: '', lastName: '', companyName: '', vatNumber: '' });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const u = q.data?.user;
    if (!u) return;
    setF({
      email: u.email ?? '',
      phone: (u.phone ?? '').replace(/^\+33/, ''),
      firstName: u.firstName ?? '',
      lastName: u.lastName ?? '',
      companyName: u.companyName ?? '',
      vatNumber: u.vatNumber ?? '',
    });
  }, [q.data]);

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={(q.error as Error).message} onRetry={q.refetch} />;

  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  async function save() {
    setError(null);
    const digits = f.phone.replace(/\D/g, '');
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return setError(t('emailInvalid'));
    if (digits && digits.length !== 9) return setError(t('phoneInvalid'));
    setBusy(true);
    try {
      const res = await api<{ user: User; message: string }>('/account/me', {
        method: 'PUT',
        body: { ...f, email: f.email.trim(), phone: digits ? `+33${digits}` : '' },
      });
      setUser(res.user);
      qc.invalidateQueries({ queryKey: ['me'] });
      toast(res.message || translate(accountMessages, 'profileSaved'));
    } catch (e) {
      setError(e instanceof Error ? e.message : translate(commonMessages, 'serverError'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormScreen icon={UserRound} title={t('myInfo')}>
      <Input label={t('emailFieldLabel')} placeholder="exemple@domaine.fr" value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
      <Input label={t('phoneLabel')} prefix="+33" placeholder="xxxxxxxxx" value={f.phone} onChangeText={(v) => set('phone')(v.replace(/[^\d\s]/g, ''))} keyboardType="phone-pad" maxLength={12} />
      <Input label={t('firstName')} value={f.firstName} onChangeText={set('firstName')} />
      <Input label={t('lastName')} value={f.lastName} onChangeText={set('lastName')} />
      <Input label={t('companyName')} placeholder="AUTO CLUB FR" value={f.companyName} onChangeText={set('companyName')} />
      <Input label={t('vatNumber')} placeholder="FR75928902188" value={f.vatNumber} onChangeText={set('vatNumber')} autoCapitalize="characters" />
      {error ? <Notice text={error} /> : null}
      <SaveButton loading={busy} onPress={save} />
    </FormScreen>
  );
}
