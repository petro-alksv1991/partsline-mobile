import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import { colors, radius } from '@/lib/theme';
import type { TecDocEngine, TecDocMake, TecDocModelSeries } from '@/lib/types';
import { useVehicle, type SearchTab, type SelectedVehicle } from '@/store/vehicle';
import { Button, Input, Notice } from './ui';
import { PickerField, type PickerOption } from './PickerModal';
import { translate, useT } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';
import { garageMessages } from '@/i18n/messages/garage';

const TABS: { key: SearchTab; label: 'tabPlate' | 'tabVehicle' | 'tabVin'; image: number }[] = [
  { key: 'PLATE', label: 'tabPlate', image: require('@/assets/images/plaque.jpeg') },
  { key: 'VEH', label: 'tabVehicle', image: require('@/assets/images/voiture.png') },
  { key: 'VIN', label: 'tabVin', image: require('@/assets/images/vin.png') },
];

type Found = (v: SelectedVehicle) => void;

function errorText(e: unknown) {
  return e instanceof ApiError ? e.message : translate(commonMessages, 'connectionError');
}

function PlateSearch({ onFound }: { onFound: Found }) {
  const t = useT(garageMessages);
  const [plate, setPlate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    const q = plate.trim();
    if (!q) return setError(t('enterPlate'));
    setError(null);
    setLoading(true);
    try {
      const d = await api('/vehicles/resolve', { query: { type: 'plate', q } });
      onFound({ kTypeNumber: d.kTypeNumber, carName: d.carName, mfrName: d.mfrName, plate: q, ...(d.vin ? { vin: d.vin } : {}) });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ gap: 12 }}>
      <Input
        value={plate}
        onChangeText={(t) => setPlate(t.toUpperCase())}
        placeholder="AA-123-AA"
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={submit}
        editable={!loading}
      />
      <Button title={loading ? t('searching') : t('search')} variant="black" loading={loading} onPress={submit} />
      {error ? <Notice text={error} /> : null}
    </View>
  );
}

const FUEL_GROUPS = ['fuelDiesel', 'fuelPetrol', 'fuelHybrid', 'fuelElectric', 'fuelOther'] as const;
function fuelGroup(engineType?: string): (typeof FUEL_GROUPS)[number] {
  const ft = engineType?.toLowerCase() ?? '';
  if (ft.includes('diesel')) return 'fuelDiesel';
  if (ft.includes('essence') || ft.includes('petrol') || ft.includes('benzi')) return 'fuelPetrol';
  if (ft.includes('hybrid')) return 'fuelHybrid';
  if (ft.includes('electr') || ft.includes('électr')) return 'fuelElectric';
  return 'fuelOther';
}

function ModelSearch({ onFound }: { onFound: Found }) {
  const t = useT(garageMessages);
  const [mfrId, setMfrId] = useState<number | null>(null);
  const [seriesId, setSeriesId] = useState<number | null>(null);
  const [kType, setKType] = useState<number | null>(null);

  const makes = useQuery({
    queryKey: ['makes'],
    queryFn: () => api<{ makes: TecDocMake[] }>('/vehicles/makes').then((d) => d.makes),
    staleTime: 24 * 3600_000,
  });
  const models = useQuery({
    queryKey: ['models', mfrId],
    enabled: mfrId != null,
    queryFn: () => api<{ models: TecDocModelSeries[] }>('/vehicles/models', { query: { mfrId } }).then((d) => d.models),
    staleTime: 24 * 3600_000,
  });
  const engines = useQuery({
    queryKey: ['engines', mfrId, seriesId],
    enabled: mfrId != null && seriesId != null,
    queryFn: () =>
      api<{ engines: TecDocEngine[] }>('/vehicles/engines', { query: { mfrId, modelSeriesId: seriesId } }).then((d) => d.engines),
    staleTime: 24 * 3600_000,
  });

  const engineOptions: PickerOption[] = FUEL_GROUPS.flatMap((g) =>
    (engines.data ?? [])
      .filter((e) => fuelGroup(e.engineType) === g)
      .map((e) => ({
        value: e.kTypeNumber,
        group: t(g),
        label: `${e.description} ${e.powerKw ?? ''}kW ${e.cylinderCapacityCcm ?? ''}cm³`,
        sublabel: `${e.constructionIntervalFrom ?? ''} → ${e.constructionIntervalTo ?? ''}`,
      })),
  );

  function submit() {
    if (!kType) return;
    const make = makes.data?.find((m) => m.mfrId === mfrId);
    const model = models.data?.find((m) => m.vehicleModelSeriesId === seriesId);
    onFound({
      kTypeNumber: kType,
      carName: [make?.mfrName, model?.vehicleModelSeriesName].filter(Boolean).join(' '),
      mfrName: make?.mfrName ?? '',
    });
  }

  return (
    <View style={{ gap: 12 }}>
      <PickerField
        placeholder={t('brand')}
        value={mfrId}
        loading={makes.isLoading}
        disabled={!makes.data?.length}
        options={(makes.data ?? []).map((m) => ({ value: m.mfrId, label: m.mfrName }))}
        onChange={(v) => {
          setMfrId(Number(v));
          setSeriesId(null);
          setKType(null);
        }}
      />
      <PickerField
        placeholder={t('model')}
        value={seriesId}
        loading={models.isFetching}
        disabled={!mfrId}
        options={(models.data ?? []).map((m) => ({ value: m.vehicleModelSeriesId, label: m.vehicleModelSeriesName }))}
        onChange={(v) => {
          setSeriesId(Number(v));
          setKType(null);
        }}
      />
      <PickerField
        placeholder={t('engine')}
        value={kType}
        loading={engines.isFetching}
        disabled={!seriesId}
        options={engineOptions}
        onChange={(v) => setKType(Number(v))}
      />
      {makes.error ? <Notice text={errorText(makes.error)} /> : null}
      <Button title={t('searchParts')} variant="black" disabled={!kType} onPress={submit} />
    </View>
  );
}

function VinSearch({ onFound }: { onFound: Found }) {
  const t = useT(garageMessages);
  const [vin, setVin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clean = vin.replace(/\s/g, '');
  const valid = /^[A-HJ-NPR-Z0-9]{17}$/i.test(clean);
  const tooShort = clean.length > 0 && clean.length < 17;

  async function submit() {
    if (!valid) return setError(t('vinInvalid'));
    setError(null);
    setLoading(true);
    try {
      const v = clean.toUpperCase();
      const d = await api('/vehicles/resolve', { query: { type: 'vin', q: v } });
      onFound({ kTypeNumber: d.kTypeNumber, carName: d.carName, mfrName: d.mfrName, vin: v, ...(d.plate ? { plate: d.plate } : {}) });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ gap: 12 }}>
      <Input
        value={vin}
        onChangeText={(t) => {
          setVin(t.toUpperCase());
          setError(null);
        }}
        placeholder={t('vinPlaceholder')}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={20}
        style={{ fontFamily: 'monospace' }}
        error={tooShort ? t('vinLength', { n: clean.length }) : null}
        returnKeyType="search"
        onSubmitEditing={submit}
      />
      <Button title={loading ? t('searching') : t('search')} variant="black" loading={loading} disabled={!valid} onPress={submit} />
      <Text style={{ fontSize: 12, color: colors.gray400 }}>{t('vinHint')}</Text>
      {error ? <Notice text={error} /> : null}
    </View>
  );
}

/** Три вкладки пошуку авто (як VehicleSearchWidget на сайті). */
export function VehicleSearchPanel({ onDone }: { onDone?: () => void }) {
  const t = useT(garageMessages);
  const [tab, setTab] = useState<SearchTab>('PLATE');
  const setVehicle = useVehicle((s) => s.setVehicle);
  const found = (v: SelectedVehicle) => {
    setVehicle({ ...v, searchTab: tab });
    onDone?.();
  };
  return (
    <View style={styles.box}>
      <View style={styles.tabs}>
        {TABS.map((tb) => {
          const active = tb.key === tab;
          return (
            <Pressable key={tb.key} onPress={() => setTab(tb.key)} style={[styles.tab, active && { backgroundColor: colors.orangeTint }]}>
              <Image source={tb.image} style={{ width: 40, height: 40 }} contentFit="contain" />
              <Text style={[styles.tabLabel, { color: active ? colors.orange : colors.gray500 }]}>{t(tb.label)}</Text>
              {active ? <View style={styles.tabBar} /> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={{ padding: 16 }}>
        {tab === 'PLATE' && <PlateSearch onFound={found} />}
        {tab === 'VEH' && <ModelSearch onFound={found} />}
        {tab === 'VIN' && <VinSearch onFound={found} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderColor: colors.gray200, borderRadius: radius['2xl'], overflow: 'hidden', backgroundColor: colors.white },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.gray200 },
  tab: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, paddingHorizontal: 4 },
  tabLabel: { fontSize: 12, fontWeight: '500' },
  tabBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, backgroundColor: colors.orange, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
});
