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

type Me = { user: User; address: Address | null };

export default function Profile() {
  return (
    <>
      <Stack.Screen options={{ title: 'Mon profil' }} />
      <RequireAuth>
        <ProfileForm />
      </RequireAuth>
    </>
  );
}

function ProfileForm() {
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
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return setError('Adresse e-mail invalide');
    if (digits && digits.length !== 9) return setError('Format de numéro de téléphone invalide (ex: +33xxxxxxxxx)');
    setBusy(true);
    try {
      const res = await api<{ user: User; message: string }>('/account/me', {
        method: 'PUT',
        body: { ...f, email: f.email.trim(), phone: digits ? `+33${digits}` : '' },
      });
      setUser(res.user);
      qc.invalidateQueries({ queryKey: ['me'] });
      toast(res.message || 'Données enregistrées avec succès.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur serveur');
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormScreen icon={UserRound} title="Mes informations">
      <Input label="Adresse de messagerie *" placeholder="exemple@domaine.fr" value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
      <Input label="Téléphone" prefix="+33" placeholder="xxxxxxxxx" value={f.phone} onChangeText={(v) => set('phone')(v.replace(/[^\d\s]/g, ''))} keyboardType="phone-pad" maxLength={12} />
      <Input label="Prénom du titulaire" value={f.firstName} onChangeText={set('firstName')} />
      <Input label="Nom de famille" value={f.lastName} onChangeText={set('lastName')} />
      <Input label="Nom de la compagnie" placeholder="AUTO CLUB FR" value={f.companyName} onChangeText={set('companyName')} />
      <Input label="N° TVA intracommunautaire" placeholder="FR75928902188" value={f.vatNumber} onChangeText={set('vatNumber')} autoCapitalize="characters" />
      {error ? <Notice text={error} /> : null}
      <SaveButton loading={busy} onPress={save} />
    </FormScreen>
  );
}
