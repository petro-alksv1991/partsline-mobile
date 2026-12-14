import { Text } from 'react-native';
import { Tabs } from 'expo-router';
import { Car, House, LayoutGrid, ShoppingCart, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/lib/theme';
import { useAuth } from '@/store/auth';
import { cartCount, useCart } from '@/store/cart';

const blackHeader = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.black },
  headerTintColor: colors.white,
  headerTitleStyle: { fontWeight: '600' as const },
  headerShadowVisible: false,
};

export default function TabsLayout() {
  const count = useCart((s) => cartCount(s.items));
  const insets = useSafeAreaInsets();
  // Новий дизайн кабінету (без шапки) — лише для залогінених; гість бачить звичну чорну шапку.
  const loggedIn = useAuth((s) => !!s.token);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brandRed,
        tabBarInactiveTintColor: colors.gray900,
        tabBarActiveBackgroundColor: colors.red50,
        // Довгі підписи («Mon compte») трохи зменшуються, а не обрізаються.
        tabBarLabel: ({ color, children }) => (
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ color, fontSize: 11, fontWeight: '600', letterSpacing: -0.2, marginTop: 2 }}>
            {children}
          </Text>
        ),
        // Активна вкладка — світло-червона «пілюля», як у макеті кабінету.
        tabBarItemStyle: { borderRadius: 14, overflow: 'hidden', marginHorizontal: 2 },
        tabBarStyle: { borderTopColor: colors.gray200, height: 66 + insets.bottom, paddingTop: 5, paddingBottom: insets.bottom + 5, paddingHorizontal: 2 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: ({ color }) => <House size={24} color={color} /> }} />
      <Tabs.Screen name="catalog" options={{ title: 'Catalogue', tabBarIcon: ({ color }) => <LayoutGrid size={24} color={color} /> }} />
      <Tabs.Screen name="garage" options={{ title: 'Mon garage', ...blackHeader, tabBarIcon: ({ color }) => <Car size={24} color={color} /> }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Panier',
          tabBarIcon: ({ color }) => <ShoppingCart size={24} color={color} />,
          tabBarBadge: count > 0 ? (count > 99 ? '99+' : count) : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.brandRed, fontSize: 11 },
        }}
      />
      <Tabs.Screen name="account" options={{ title: 'Mon compte', ...(loggedIn ? {} : { headerTitle: 'Mon compte', ...blackHeader }), tabBarIcon: ({ color }) => <User size={24} color={color} /> }} />
    </Tabs>
  );
}
