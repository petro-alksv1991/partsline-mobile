import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  type SharedValue,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Car, ChevronRight, Search } from 'lucide-react-native';
import { colors, radius } from '@/lib/theme';
import { useVehicle } from '@/store/vehicle';
import { useT } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';
import { LanguageSwitcher } from './LanguageSwitcher';

const SEARCH_HEIGHT = 42;
const BAR_PADDING = 16;
const LOGO_MAX_WIDTH = 190;
const LOGO_ASPECT = 190 / 37;
/** Мінімальний відступ між логотипом і кнопкою мови. */
const LOGO_LANG_GAP = 10;
/** Орієнтовна ширина кнопки мови до першого вимірювання (onLayout). */
const LANG_WIDTH_ESTIMATE = 76;
const SEARCH_GAP = 10;
/** Скільки пікселів треба прокрутити в один бік, щоб пошук сховався/з'явився. */
const SCROLL_THRESHOLD = 6;

/**
 * Ховає рядок пошуку в шапці при прокрутці вниз і показує при прокрутці вгору.
 * `onScroll` — для Animated.ScrollView / Animated.FlatList, `searchVisible` — передати в TopBar.
 */
export function useCollapsibleSearch() {
  const searchVisible = useSharedValue(1);
  const target = useSharedValue(1);
  const lastY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      const y = e.contentOffset.y;
      const dy = y - lastY.value;
      let next = target.value;
      if (y <= 0) next = 1;
      else if (dy > SCROLL_THRESHOLD) next = 0;
      else if (dy < -SCROLL_THRESHOLD) next = 1;
      else return;
      lastY.value = y;
      if (next !== target.value) {
        target.value = next;
        searchVisible.value = withTiming(next, { duration: 200 });
      }
    },
  });

  return { onScroll, searchVisible };
}

/** Світла шапка сайту: логотип по центру + рядок пошуку (ховається при прокрутці, якщо передано searchVisible). */
export function TopBar({
  showSearch = true,
  showVehicle = true,
  searchVisible,
}: {
  showSearch?: boolean;
  showVehicle?: boolean;
  searchVisible?: SharedValue<number>;
}) {
  const insets = useSafeAreaInsets();
  const t = useT(commonMessages);
  const vehicle = useVehicle((s) => s.selectedVehicle);
  const { width: screenWidth } = useWindowDimensions();
  const [langWidth, setLangWidth] = useState(LANG_WIDTH_ESTIMATE);

  // Логотип лишається точно по центру, тому з обох боків резервуємо місце під кнопку мови.
  const logoWidth = Math.min(
    LOGO_MAX_WIDTH,
    Math.max(0, screenWidth - BAR_PADDING * 2 - (langWidth + LOGO_LANG_GAP) * 2),
  );

  const searchStyle = useAnimatedStyle(() => {
    const p = searchVisible ? searchVisible.value : 1;
    return {
      height: interpolate(p, [0, 1], [0, SEARCH_HEIGHT + SEARCH_GAP]),
      opacity: p,
    };
  });

  return (
    <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
      <View style={styles.logoRow}>
        <Pressable style={styles.logoWrap} onPress={() => router.navigate('/')} accessibilityLabel="PartsLine">
          <Image
            source={require('@/assets/images/logo-dark.png')}
            style={{ width: logoWidth, height: logoWidth / LOGO_ASPECT }}
            contentFit="contain"
          />
        </Pressable>
        <View style={styles.lang} onLayout={(e) => setLangWidth(e.nativeEvent.layout.width)}>
          <LanguageSwitcher />
        </View>
      </View>
      {showSearch ? (
        <Animated.View style={[styles.searchWrap, searchStyle]}>
          <Pressable style={styles.search} onPress={() => router.push('/search')} accessibilityRole="search">
            <Text style={styles.placeholder}>{t('searchPlaceholder')}</Text>
            <Search size={20} color={colors.gray500} />
          </Pressable>
        </Animated.View>
      ) : null}
      {showVehicle ? (
        <Pressable style={styles.vehicle} onPress={() => router.push('/vehicle')}>
          <Car size={18} color={colors.orange} />
          <Text numberOfLines={1} style={styles.vehicleText}>
            {vehicle ? vehicle.carName || vehicle.mfrName : t('selectVehicle')}
          </Text>
          <ChevronRight size={18} color={colors.gray400} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.headerBg, paddingHorizontal: BAR_PADDING, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.headerBgBorder },
  logoRow: { alignItems: 'center', justifyContent: 'center', minHeight: 32 },
  logoWrap: { alignSelf: 'center' },
  lang: { position: 'absolute', right: 0, top: 0, bottom: 0, justifyContent: 'center' },
  searchWrap: { overflow: 'hidden', justifyContent: 'flex-end' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    height: SEARCH_HEIGHT,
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
    marginTop: 10,
  },
  vehicleText: { flex: 1, color: colors.white, fontSize: 14, fontWeight: '500' },
});
