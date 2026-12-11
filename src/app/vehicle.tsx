import { ScrollView, Text } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/lib/theme';
import { useVehicle } from '@/store/vehicle';
import { VehicleSearchPanel } from '@/components/VehicleSearch';
import { VehicleInfoCard } from '@/components/VehicleInfoCard';
import { Button } from '@/components/ui';

/** Вибір авто: за номером, моделлю або VIN. */
export default function VehicleScreen() {
  const vehicle = useVehicle((s) => s.selectedVehicle);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled" style={{ backgroundColor: colors.white }}>
      <Text style={{ fontSize: 22, fontWeight: '600' }}>Trouvez vos pièces</Text>
      <Text style={{ color: colors.gray600, marginTop: -8 }}>Recherche par immatriculation, VIN ou véhicule</Text>
      {vehicle ? (
        <>
          <VehicleInfoCard />
          <Button title="Voir les pièces" variant="black" onPress={() => (router.canGoBack() ? router.back() : router.replace('/catalog'))} />
        </>
      ) : (
        <VehicleSearchPanel onDone={() => (router.canGoBack() ? router.back() : router.replace('/catalog'))} />
      )}
    </ScrollView>
  );
}
