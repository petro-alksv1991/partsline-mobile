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
import { translate, useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';
import { commonMessages } from '@/i18n/messages/common';

export default function AddressScreen() {
  const t = useT(accountMessages);
  return (
    <>
      <Stack.Screen options={{ title: t('addressTitle') }} />
      <RequireAuth>
        <AddressForm />
      </RequireAuth>
    </>
  );
}

function AddressForm() {
  const t = useT(accountMessages);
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
    if (!f.country.trim() || !f.street.trim() || !f.house.trim() || !f.zip.trim() || !f.city.trim()) return setError(t('fillAllFields'));
    if (!/^\d+$/.test(f.house.trim())) return setError(t('houseNumberInvalid'));
    setBusy(true);
    try {
      const res = await api<{ message: string }>('/account/address', { method: 'PUT', body: f });
      qc.invalidateQueries({ queryKey: ['me'] });
      toast(res.message || translate(accountMessages, 'addressSaved'));
    } catch (e) {
      setError(e instanceof Error ? e.message : translate(commonMessages, 'serverError'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormScreen icon={MapPin} title={t('addressTitle')}>
      <Input label={t('country')} placeholder="France" value={f.country} onChangeText={set('country')} />
      <Input label={t('street')} placeholder="Rue Gay-Lussac" value={f.street} onChangeText={set('street')} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Input label={t('houseNumber')} placeholder="17" value={f.house} onChangeText={set('house')} keyboardType="number-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label={t('zip')} placeholder="95500" value={f.zip} onChangeText={set('zip')} keyboardType="number-pad" />
        </View>
      </View>
      <Input label={t('city')} placeholder="Gonesse" value={f.city} onChangeText={set('city')} />
      {error ? <Notice text={error} /> : null}
      <SaveButton loading={busy} onPress={save} />
    </FormScreen>
  );
}
