import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useSegments, type Href } from 'expo-router';
import { Car, House, LayoutGrid, ShoppingCart, User, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/lib/theme';
import { cartCount, useCart } from '@/store/cart';

type TabName = 'index' | 'catalog' | 'garage' | 'cart' | 'account';

const TABS: { name: TabName; title: string; href: Href; Icon: LucideIcon }[] = [
  { name: 'index', title: 'Accueil', href: '/', Icon: House },
  { name: 'catalog', title: 'Catalogue', href: '/catalog', Icon: LayoutGrid },
  { name: 'garage', title: 'Mon garage', href: '/garage', Icon: Car },
  { name: 'cart', title: 'Panier', href: '/cart', Icon: ShoppingCart },
  { name: 'account', title: 'Mon compte', href: '/account', Icon: User },
];

// Екрани поза вкладками, які логічно належать певній вкладці.
const OWNER: Record<string, TabName> = {
  account: 'account',
  auth: 'account',
  checkout: 'cart',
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
  const [active, setActive] = useState<TabName>('index');
  const keyboard = useKeyboardVisible();

  // На екранах без «власника» (товар, категорія, пошук) лишаємо підсвіченою останню вкладку.
  const next = segments[0] === '(tabs)' ? ((segments[1] as TabName | undefined) ?? 'index') : OWNER[segments[0] ?? ''];
  if (next && next !== active) setActive(next);

  if (keyboard) return null;

  const open = (tab: (typeof TABS)[number]) => {
    // Закриваємо все, що відкрито поверх вкладок, і перемикаємось на потрібну.
    if (router.canDismiss()) router.dismissAll();
    router.navigate(tab.href);
  };

  return (
    <View style={[styles.bar, { height: 66 + insets.bottom, paddingBottom: insets.bottom + 5 }]}>
      {TABS.map((tab) => {
        const focused = tab.name === active;
        const color = focused ? colors.brandRed : colors.gray900;
        const badge = tab.name === 'cart' && count > 0 ? (count > 99 ? '99+' : String(count)) : null;
        return (
          <Pressable
            key={tab.name}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.title}
            onPress={() => open(tab)}
            style={[styles.item, focused && { backgroundColor: colors.red50 }]}>
            <View>
              <tab.Icon size={24} color={color} />
              {badge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{badge}</Text>
                </View>
              ) : null}
            </View>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.label, { color }]}>
              {tab.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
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

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.gray200,
    paddingTop: 5,
    paddingHorizontal: 2,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 14, marginHorizontal: 2 },
  label: { fontSize: 11, fontWeight: '600', letterSpacing: -0.2, marginTop: 2 },
  badge: {
    position: 'absolute',
    top: -4,
    left: 16,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.brandRed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '600' },
});
