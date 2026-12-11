import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Car, ChevronRight, Search } from 'lucide-react-native';
import { colors, radius } from '@/lib/theme';
import { useVehicle } from '@/store/vehicle';

/** Чорна шапка сайту: логотип + рядок пошуку (на телефоні пошук — другим рядком). */
export function TopBar({ showSearch = true, showVehicle = true }: { showSearch?: boolean; showVehicle?: boolean }) {
  const insets = useSafeAreaInsets();
  const vehicle = useVehicle((s) => s.selectedVehicle);
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
      <Pressable onPress={() => router.navigate('/')} accessibilityLabel="PartsLine">
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" contentPosition="left" />
      </Pressable>
      {showSearch ? (
        <Pressable style={styles.search} onPress={() => router.push('/search')} accessibilityRole="search">
          <Text style={styles.placeholder}>Recherche : nom, code, cross-code</Text>
          <Search size={20} color={colors.gray500} />
        </Pressable>
      ) : null}
      {showVehicle ? (
        <Pressable style={styles.vehicle} onPress={() => router.push('/vehicle')}>
          <Car size={18} color={colors.orange} />
          <Text numberOfLines={1} style={styles.vehicleText}>
            {vehicle ? vehicle.carName || vehicle.mfrName : 'Sélectionnez votre véhicule'}
          </Text>
          <ChevronRight size={18} color={colors.gray400} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.black, paddingHorizontal: 16, paddingBottom: 12, gap: 10, borderBottomWidth: 1, borderBottomColor: colors.headerBorder },
  logo: { width: 190, height: 37 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    height: 42,
  },
  placeholder: { flex: 1, color: colors.gray500, fontSize: 15 },
  vehicle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1a1a1a',
    borderRadius: radius.md,
    paddingHorizontal: 12,
    height: 38,
  },
  vehicleText: { flex: 1, color: colors.white, fontSize: 14, fontWeight: '500' },
});
