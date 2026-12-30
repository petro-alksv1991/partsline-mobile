import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useSegments, type Href } from 'expo-router';
import { Car, House, LayoutGrid, ShoppingCart, User, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useUnreadMessages } from '@/lib/messages';
import { colors } from '@/lib/theme';
import { useAuth } from '@/store/auth';
import { cartCount, useCart } from '@/store/cart';
import { useT } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';

type TabName = 'index' | 'catalog' | 'garage' | 'cart' | 'account';
type TabTitle = 'tabHome' | 'tabCatalog' | 'tabGarage' | 'tabCart' | 'tabAccount';

const TABS: { name: TabName; title: TabTitle; href: Href; Icon: LucideIcon }[] = [
  { name: 'index', title: 'tabHome', href: '/', Icon: House },
  { name: 'catalog', title: 'tabCatalog', href: '/catalog', Icon: LayoutGrid },
  { name: 'garage', title: 'tabGarage', href: '/garage', Icon: Car },
  { name: 'cart', title: 'tabCart', href: '/cart', Icon: ShoppingCart },
  { name: 'account', title: 'tabAccount', href: '/account', Icon: User },
];

// Екрани поза вкладками, які логічно належать певній вкладці.
const OWNER: Record<string, TabName> = {
  account: 'account',
  auth: 'account',
  checkout: 'cart',
  garage: 'garage',
  service: 'garage',
  messages: 'garage',
};

/**
 * Нижня панель вкладок для всього застосунку. Живе в кореневому layout під Stack,
 * тому видна і на вкладках, і на екранах, відкритих поверх них (товар, категорія, оформлення…).
 */
export function AppTabBar() {
  const insets = useSafeAreaInsets();
  const segments = useSegments() as string[];
  const count = useCart((s) => cartCount(s.items));
  const loggedIn = useAuth((s) => !!s.token);
  const unread = useUnreadMessages();
  // «Мій гараж» має сенс лише для залогіненого користувача.
  const tabs = loggedIn ? TABS : TABS.filter((t) => t.name !== 'garage');
  const [active, setActive] = useState<TabName>('index');
  const keyboard = useKeyboardVisible();
  const [width, setWidth] = useState(0);

  // На екранах без «власника» (товар, категорія, пошук) лишаємо підсвіченою останню вкладку.
  const next = segments[0] === '(tabs)' ? ((segments[1] as TabName | undefined) ?? 'index') : OWNER[segments[0] ?? ''];
  if (next && next !== active) setActive(next);

  if (keyboard) return null;

  const open = (tab: (typeof TABS)[number]) => {
    // Закриваємо все, що відкрито поверх вкладок, і перемикаємось на потрібну.
    if (router.canDismiss()) router.dismissAll();
    router.navigate(tab.href);
  };

  const index = tabs.findIndex((t) => t.name === active);

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.row} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && index >= 0 ? <Indicator index={index} tabWidth={width / tabs.length} /> : null}
        {tabs.map((tab) => (
          <TabItem
            key={tab.name}
            tab={tab}
            focused={tab.name === active}
            badge={tab.name === 'cart' ? badgeText(count, 99) : tab.name === 'garage' ? badgeText(unread, 9) : null}
            onPress={() => open(tab)}
          />
        ))}
      </View>
    </View>
  );
}

/** Текст бейджа: null для нуля, «9+» / «99+» понад ліміт. */
function badgeText(n: number, max: number) {
  if (n <= 0) return null;
  return n > max ? `${max}+` : String(n);
}

const SPRING = { damping: 18, stiffness: 220, mass: 0.6 };

/** Тонка червона риска над активною вкладкою, що плавно переїжджає між ними. */
function Indicator({ index, tabWidth }: { index: number; tabWidth: number }) {
  const x = useSharedValue(index * tabWidth);
  useEffect(() => {
    x.set(withSpring(index * tabWidth, SPRING));
  }, [index, tabWidth, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value + (tabWidth - INDICATOR_W) / 2 }] }));
  return <Animated.View pointerEvents="none" style={[styles.indicator, style]} />;
}

function TabItem({
  tab,
  focused,
  badge,
  onPress,
}: {
  tab: (typeof TABS)[number];
  focused: boolean;
  badge: string | null;
  onPress: () => void;
}) {
  const t = useT(commonMessages);
  const title = t(tab.title);
  const progress = useSharedValue(focused ? 1 : 0);
  const press = useSharedValue(1);

  useEffect(() => {
    progress.set(withTiming(focused ? 1 : 0, { duration: 220 }));
  }, [focused, progress]);

  const pill = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scaleX: 0.6 + progress.value * 0.4 }],
  }));
  const icon = useAnimatedStyle(() => ({
    transform: [{ scale: press.value }, { translateY: -progress.value }],
  }));

  const color = focused ? colors.brandRed : colors.gray500;

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={badge ? `${title}, ${badge}` : title}
      onPressIn={() => {
        press.set(withSpring(0.88, SPRING));
      }}
      onPressOut={() => {
        press.set(withSpring(1, SPRING));
      }}
      onPress={() => {
        if (!focused && Platform.OS !== 'web') Haptics.selectionAsync();
        onPress();
      }}
      style={styles.item}>
      <View style={styles.iconWrap}>
        <Animated.View style={[styles.pill, pill]} />
        <Animated.View style={icon}>
          <tab.Icon size={22} color={color} strokeWidth={focused ? 2.4 : 1.9} />
        </Animated.View>
        {badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.label, { color: focused ? colors.gray900 : colors.gray500 }, focused && styles.labelActive]}>
        {title}
      </Text>
    </Pressable>
  );
}

function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return visible;
}

const INDICATOR_W = 28;

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.tabBarBg,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 8,
    paddingHorizontal: 6,
    // М'яка тінь угору замість жорсткої лінії.
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 16,
  },
  row: { flexDirection: 'row' },
  indicator: {
    position: 'absolute',
    top: -8,
    left: 0,
    width: INDICATOR_W,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: colors.brandRed,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 2 },
  iconWrap: { width: 56, height: 32, alignItems: 'center', justifyContent: 'center' },
  pill: {
    ...StyleSheet.absoluteFill,
    borderRadius: 16,
    backgroundColor: colors.red50,
  },
  label: { fontSize: 11, fontWeight: '500', letterSpacing: -0.1, marginTop: 3 },
  labelActive: { fontWeight: '700' },
  badge: {
    position: 'absolute',
    top: -2,
    left: 30,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.brandRed,
    borderWidth: 2,
    borderColor: colors.tabBarBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '700', lineHeight: 12 },
});
