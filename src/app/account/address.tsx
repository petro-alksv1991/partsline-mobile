import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Address } from '@/lib/types';
import { toast } from '@/store/toast';
import { MapPin } from 'lucide-react-native';
import { ErrorView, Input, Loading, Notice } from '@/components/ui';
import { FormScreen, SaveButton } from '@/components/FormScreen';
import { RequireAuth } from '@/components/RequireAuth';

export default function AddressScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Adresse' }} />
      <RequireAuth>
        <AddressForm />
      </RequireAuth>
    </>
  );
}

function AddressForm() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['me'], queryFn: () => api<{ address: Address | null }>('/account/me') });
  const [f, setF] = useState<Address>({ country: '', street: '', house: '', zip: '', city: '' });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (q.data?.address) setF({ ...q.data.address, house: String(q.data.address.house ?? '') });
  }, [q.data]);

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={(q.error as Error).message} onRetry={q.refetch} />;
  const set = (k: keyof Address) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  async function save() {
    setError(null);
    if (!f.country.trim() || !f.street.trim() || !f.house.trim() || !f.zip.trim() || !f.city.trim()) return setError('Veuillez remplir tous les champs.');
    if (!/^\d+$/.test(f.house.trim())) return setError('Le numéro de maison doit être un nombre.');
    setBusy(true);
    try {
      const res = await api<{ message: string }>('/account/address', { method: 'PUT', body: f });
      qc.invalidateQueries({ queryKey: ['me'] });
      toast(res.message || 'Adresse enregistrée avec succès.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur serveur');
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormScreen icon={MapPin} title="Mon adresse">
      <Input label="Pays" placeholder="France" value={f.country} onChangeText={set('country')} />
      <Input label="Rue" placeholder="Rue Gay-Lussac" value={f.street} onChangeText={set('street')} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Input label="Numéro de maison" placeholder="17" value={f.house} onChangeText={set('house')} keyboardType="number-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="Code postal" placeholder="95500" value={f.zip} onChangeText={set('zip')} keyboardType="number-pad" />
        </View>
      </View>
      <Input label="Ville" placeholder="Gonesse" value={f.city} onChangeText={set('city')} />
      {error ? <Notice text={error} /> : null}
      <SaveButton loading={busy} onPress={save} />
    </FormScreen>
  );
}
