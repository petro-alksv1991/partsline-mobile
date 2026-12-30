import { ScrollView, Text } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/lib/theme';
import { useVehicle } from '@/store/vehicle';
import { VehicleSearchPanel } from '@/components/VehicleSearch';
import { VehicleInfoCard } from '@/components/VehicleInfoCard';
import { Button } from '@/components/ui';
import { useT } from '@/i18n';
import { garageMessages } from '@/i18n/messages/garage';

/** Вибір авто: за номером, моделлю або VIN. */
export default function VehicleScreen() {
  const vehicle = useVehicle((s) => s.selectedVehicle);
  const t = useT(garageMessages);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled" style={{ backgroundColor: colors.white }}>
      <Text style={{ fontSize: 22, fontWeight: '600' }}>{t('findParts')}</Text>
      <Text style={{ color: colors.gray600, marginTop: -8 }}>{t('findPartsSub')}</Text>
      {vehicle ? (
        <>
          <VehicleInfoCard />
          <Button title={t('seeParts')} variant="black" onPress={() => (router.canGoBack() ? router.back() : router.replace('/catalog'))} />
        </>
      ) : (
        <VehicleSearchPanel onDone={() => (router.canGoBack() ? router.back() : router.replace('/catalog'))} />
      )}
    </ScrollView>
  );
}
