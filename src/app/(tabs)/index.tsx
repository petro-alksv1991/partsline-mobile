import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Package } from 'lucide-react-native';
import { api } from '@/lib/api';
import { imageSource } from '@/lib/config';
import { colors, radius, shadow } from '@/lib/theme';
import type { CategoryNode, Contact } from '@/lib/types';
import { useVehicle } from '@/store/vehicle';
import { TopBar } from '@/components/TopBar';
import { BannerCarousel } from '@/components/BannerCarousel';
import { CategoryShortcuts } from '@/components/CategoryShortcuts';
import { VehicleSearchPanel } from '@/components/VehicleSearch';
import { VehicleInfoCard } from '@/components/VehicleInfoCard';
import { InfoLinks } from '@/components/InfoLinks';
import { ErrorView, Loading } from '@/components/ui';

const BRANDS = [
  { name: 'FEBI BILSTEIN', src: require('@/assets/brands/logo_615.webp') },
  { name: 'BOSCH', src: require('@/assets/brands/logo_624.webp') },
  { name: 'ATE', src: require('@/assets/brands/logo_628.webp') },
  { name: 'MANN-FILTER', src: require('@/assets/brands/logo_656.webp') },
  { name: 'NGK', src: require('@/assets/brands/logo_658.webp') },
  { name: 'ELRING', src: require('@/assets/brands/logo_796.webp') },
  { name: 'MEYLE', src: require('@/assets/brands/logo_1546.webp') },
  { name: 'TRW', src: require('@/assets/brands/logo_1547.webp') },
];

export default function Home() {
  const vehicle = useVehicle((s) => s.selectedVehicle);
  const home = useQuery({
    queryKey: ['home'],
    queryFn: () => api<{ categories: CategoryNode[]; contact: Contact | null }>('/home'),
  });
  const contact = home.data?.contact;

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <TopBar showVehicle={false} />
      <ScrollView
        refreshControl={<RefreshControl refreshing={home.isRefetching} onRefresh={() => void home.refetch()} tintColor={colors.orange} />}>
        <CategoryShortcuts />
        <BannerCarousel />

        <View style={styles.section}>
          <Text style={styles.h1}>Trouvez vos pièces</Text>
          <Text style={styles.sub}>EUR • Recherche par immatriculation, VIN ou véhicule</Text>
          <View style={{ marginTop: 20 }}>{vehicle ? <VehicleInfoCard /> : <VehicleSearchPanel />}</View>

          {contact ? (
            <View style={[styles.contact]}>
              <Text style={{ fontSize: 18, fontWeight: '600' }}>{contact.title}</Text>
              {contact.subtitle ? <Text style={[styles.sub, { fontSize: 14 }]}>{contact.subtitle}</Text> : null}
              {contact.phone ? (
                <View style={{ marginTop: 14 }}>
                  <Text style={styles.caption}>TÉLÉPHONE</Text>
                  <Pressable onPress={() => Linking.openURL(`tel:${contact.phone!.replace(/\s+/g, '')}`)}>
                    <Text style={styles.contactValue}>{contact.phone}</Text>
                  </Pressable>
                </View>
              ) : null}
              {contact.email ? (
                <View style={{ marginTop: 10 }}>
                  <Text style={styles.caption}>EMAIL</Text>
                  <Pressable onPress={() => Linking.openURL(`mailto:${contact.email}`)}>
                    <Text style={[styles.contactValue, { fontSize: 15, fontWeight: '500' }]}>{contact.email}</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={[styles.section, { paddingTop: 0 }]}>
          <Text style={styles.h1}>Toutes nos pièces auto, pièces détachées</Text>
          <Text style={{ color: colors.orange600, fontWeight: '600', marginTop: 4 }}>Pièces détachées automobile par famille de produit</Text>
          <View style={{ marginTop: 20, gap: 16 }}>
            {home.isLoading ? <Loading /> : null}
            {home.error ? <ErrorView message={(home.error as Error).message} onRetry={() => home.refetch()} /> : null}
            {home.data?.categories.map((cat, i) => (
              <Pressable
                key={cat.slug}
                onPress={() => router.push({ pathname: '/category/[slug]', params: { slug: cat.slug } })}
                style={({ pressed }) => [styles.catCard, pressed && { opacity: 0.85 }]}>
                <View style={styles.catRow}>
                  <View style={styles.catImage}>
                    {cat.image ? (
                      <Image
                        source={imageSource(cat.image, 200)}
                        style={StyleSheet.absoluteFill}
                        contentFit="contain"
                        contentPosition="left"
                        priority={i === 0 ? 'high' : 'normal'}
                      />
                    ) : (
                      <Package size={32} color={colors.orange600} strokeWidth={1.5} />
                    )}
                  </View>
                  <Text style={styles.catTitle}>{cat.name}</Text>
                </View>
                {cat.description ? <Text style={styles.catDesc}>{cat.description}</Text> : null}
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.section, { paddingTop: 0 }]}>
          <Text style={[styles.h1, { fontSize: 20 }]}>Pièces détachées de grandes marques</Text>
          <View style={styles.brands}>
            {BRANDS.map((b) => (
              <View key={b.name} style={styles.brand}>
                <Image source={b.src} style={{ width: '100%', height: 40 }} contentFit="contain" accessibilityLabel={b.name} />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.question}>
          <Text style={{ color: colors.gray600, fontSize: 14 }}>
            UNE QUESTION ? Contactez-nous au :{' '}
            <Text style={{ fontWeight: '600', color: colors.gray900 }}>{contact?.phone ?? ''}</Text> du lundi au vendredi de 8h à 20h
          </Text>
        </View>
        <InfoLinks />
        <View style={styles.footerBar}>
          <Text style={{ color: colors.white, fontSize: 13 }}>© PARTSLINE</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, paddingVertical: 32 },
  h1: { fontSize: 24, fontWeight: '600', color: colors.gray900 },
  sub: { color: colors.gray600, marginTop: 4, fontSize: 15 },
  caption: { fontSize: 12, color: colors.gray500, letterSpacing: 0.5 },
  contact: { marginTop: 24, borderWidth: 1, borderColor: colors.gray200, borderRadius: radius['2xl'], padding: 16 },
  contactValue: { fontSize: 17, fontWeight: '600', color: colors.gray900, marginTop: 2 },
  catCard: { backgroundColor: colors.white, borderRadius: radius['2xl'], padding: 16, ...shadow.card, shadowOpacity: 0.12, shadowRadius: 8 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  catImage: { width: '42%', height: 96, justifyContent: 'center' },
  catTitle: { flex: 1, textAlign: 'right', fontSize: 16, fontWeight: '700', color: colors.gray900, lineHeight: 22 },
  catDesc: { marginTop: 8, fontSize: 14, color: colors.gray600, lineHeight: 21 },
  brands: { marginTop: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  brand: { width: '47%', flexGrow: 1, borderWidth: 1, borderColor: colors.gray200, borderRadius: radius.xl, paddingVertical: 16, paddingHorizontal: 12, alignItems: 'center', ...shadow.card, shadowOpacity: 0.04 },
  question: { borderTopWidth: 1, borderTopColor: colors.gray200, backgroundColor: colors.gray50, padding: 16 },
  footerBar: { backgroundColor: colors.blue700, padding: 14 },
});
