import { useState, type ComponentType } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeftRight,
  Barcode,
  Calendar,
  Car,
  CarFront,
  ChevronDown,
  ChevronUp,
  CircleGauge,
  ClipboardList,
  Cog,
  Cylinder,
  Droplet,
  Droplets,
  Fuel,
  Settings2,
} from 'lucide-react-native';
import { api } from '@/lib/api';
import { colors, radius } from '@/lib/theme';
import { vehicleBrandLogoUrl } from '@/lib/product';
import type { FluidSpec, VehicleDetails } from '@/lib/types';
import { useVehicle } from '@/store/vehicle';
import { CopyButton } from './product-bits';
import { useT } from '@/i18n';
import { garageMessages } from '@/i18n/messages/garage';

type IconType = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

function BrandLogo({ mfrName }: { mfrName: string }) {
  const src = vehicleBrandLogoUrl(mfrName);
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <View style={styles.logoFallback}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: colors.gray700, textTransform: 'uppercase', textAlign: 'center' }}>{mfrName}</Text>
      </View>
    );
  }
  return <Image source={{ uri: src }} style={styles.logo} contentFit="contain" contentPosition="left" onError={() => setFailed(true)} />;
}

function IdBox({ label, value, icon: Icon }: { label: string; value: string; icon: IconType }) {
  return (
    <View style={styles.idBox}>
      <Icon size={20} color={colors.orange} strokeWidth={1.75} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.idLabel}>{label}</Text>
        <Text numberOfLines={1} style={styles.idValue}>
          {value}
        </Text>
      </View>
      <CopyButton value={value} color={colors.orange} />
    </View>
  );
}

function InfoCell({ label, value, icon: Icon }: { label: string; value?: string | number | null; icon: IconType }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <View style={styles.cell}>
      <Icon size={20} color={colors.orange} strokeWidth={1.75} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.cellLabel}>{label}</Text>
        <Text style={styles.cellValue}>{value}</Text>
      </View>
    </View>
  );
}

/** Картка обраного авто (як components/VehicleInfoCard.tsx). */
export function VehicleInfoCard({ compact }: { compact?: boolean }) {
  const { selectedVehicle, clearVehicle } = useVehicle();
  const t = useT(garageMessages);
  const [expanded, setExpanded] = useState(!compact);
  const k = selectedVehicle?.kTypeNumber;
  const details = useQuery({
    queryKey: ['vehicle-details', k],
    enabled: !!k,
    staleTime: 24 * 3600_000,
    queryFn: () => api<{ details: VehicleDetails; fluidSpecs: FluidSpec[] | null }>('/vehicles/details', { query: { ktype: k } }),
  });
  if (!selectedVehicle) return null;

  const d = details.data?.details;
  const fluids = details.data?.fluidSpecs;
  const { carName, mfrName, plate, vin, kTypeNumber } = selectedVehicle;
  const brand = d?.mfrName || mfrName;
  const model = d?.vehicleModelSeriesName || carName;
  const motorisation = d?.description;
  const years = d?.constructionIntervalFrom ? `${d.constructionIntervalFrom} → ${d.constructionIntervalTo || '…'}` : null;
  const metaLine = [d?.bodyStyle, years].filter(Boolean).join(' | ');
  const oil = fluids?.[0];
  const huile = oil?.volumeFrom != null ? `${oil.volumeFrom} L → ${oil.volumeTo ?? oil.volumeFrom} L` : null;
  const visco = oil?.viscosities?.length ? oil.viscosities.slice(0, 2).join(' → ') : null;

  return (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <BrandLogo mfrName={brand} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={styles.model}>{model}</Text>
            {details.isLoading ? <ActivityIndicator size="small" color={colors.orange} /> : null}
          </View>
          {motorisation ? <Text style={styles.moto}>{motorisation}</Text> : null}
          {metaLine ? <Text style={styles.meta}>{metaLine}</Text> : null}
        </View>
      </View>

      <Pressable onPress={clearVehicle} style={styles.change}>
        <ArrowLeftRight size={16} color={colors.orange} />
        <Text style={{ color: colors.orange, fontSize: 13, fontWeight: '500' }}>{t('changeVehicle')}</Text>
      </Pressable>

      {plate || vin ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {plate ? <IdBox label={t('plate')} value={plate} icon={CarFront} /> : null}
          {vin ? <IdBox label="VIN" value={vin} icon={Barcode} /> : null}
        </View>
      ) : null}

      <View style={styles.techHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
          <ClipboardList size={20} color={colors.orange} strokeWidth={1.75} />
          <Text style={{ fontSize: 14, fontWeight: '600', color: colors.gray900 }}>{t('techSpecs')}</Text>
        </View>
        <Pressable onPress={() => setExpanded((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }} hitSlop={8}>
          <Text style={{ color: colors.orange, fontSize: 13, fontWeight: '500' }}>{expanded ? t('hide') : t('show')}</Text>
          {expanded ? <ChevronUp size={16} color={colors.orange} /> : <ChevronDown size={16} color={colors.orange} />}
        </Pressable>
      </View>

      {expanded && d ? (
        <View style={styles.grid}>
          <InfoCell label={t('brand')} value={brand} icon={Settings2} />
          <InfoCell label={t('model')} value={model} icon={CarFront} />
          <InfoCell label={t('engine')} value={motorisation} icon={Cog} />
          <InfoCell label={t('years')} value={years} icon={Calendar} />
          <InfoCell label={t('power')} value={d.powerKw ? t('powerValue', { kw: d.powerKw, hp: d.powerHp }) : null} icon={CircleGauge} />
          <InfoCell label={t('cylinders')} value={d.cylinders || null} icon={Cylinder} />
          <InfoCell label={t('fuel')} value={d.fuelType} icon={Fuel} />
          <InfoCell label={t('displacement')} value={d.cylinderCapacityCcm ? `${d.cylinderCapacityCcm} cm³` : null} icon={Cylinder} />
          <InfoCell label={t('drive')} value={d.driveType} icon={Car} />
          <InfoCell label={t('valves')} value={d.valves || null} icon={Settings2} />
          <InfoCell label={t('oil')} value={huile} icon={Droplets} />
          <InfoCell label={t('viscosity')} value={visco} icon={Droplet} />
          <InfoCell label={t('engineCode')} value={d.engineCode} icon={Cog} />
          <InfoCell label={t('tecdocType')} value={kTypeNumber ? String(kTypeNumber) : null} icon={Barcode} />
          <InfoCell label={t('body')} value={d.bodyStyle} icon={Car} />
          <InfoCell label={t('engineType')} value={d.engineType} icon={Fuel} />
        </View>
      ) : null}
      {expanded && details.isLoading ? <Text style={styles.meta}>{t('loadingSpecs')}</Text> : null}
      {expanded && !d && !details.isLoading ? <Text style={styles.meta}>{t('specsUnavailable')}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.gray200, borderRadius: radius['2xl'], padding: 16, gap: 14, backgroundColor: colors.white },
  logo: { width: 96, height: 64 },
  logoFallback: { width: 96, height: 64, borderRadius: 8, backgroundColor: colors.gray50, alignItems: 'center', justifyContent: 'center', padding: 6 },
  model: { fontSize: 16, fontWeight: '700', color: colors.gray900, flexShrink: 1 },
  moto: { marginTop: 2, fontSize: 13, color: colors.gray700 },
  meta: { marginTop: 2, fontSize: 13, color: colors.gray500 },
  change: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.orange,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  idBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.orange,
    backgroundColor: colors.orangeSoft,
    borderRadius: radius.xl,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  idLabel: { fontSize: 10, fontWeight: '600', color: colors.orange, textTransform: 'uppercase', letterSpacing: 0.5 },
  idValue: { fontSize: 13, fontWeight: '700', color: colors.gray900 },
  techHeader: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.gray100, paddingTop: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  cell: { width: '50%', flexDirection: 'row', gap: 8, paddingRight: 8 },
  cellLabel: { fontSize: 11, color: colors.gray400, fontWeight: '500' },
  cellValue: { fontSize: 13, fontWeight: '600', color: colors.gray900 },
});
