import { Tabs } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { House, LayoutGrid, ShoppingCart, User, Wrench } from 'lucide-react-native';
import { api } from '@/lib/api';
import { colors } from '@/lib/theme';
import { cartCount, useCart } from '@/store/cart';
import { useAuth } from '@/store/auth';

const blackHeader = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.black },
  headerTintColor: colors.white,
  headerTitleStyle: { fontWeight: '600' as const },
  headerShadowVisible: false,
};

export default function TabsLayout() {
  const count = useCart((s) => cartCount(s.items));
  const token = useAuth((s) => s.token);
  // Крапка «нові відповіді щодо записів» (як на іконці акаунта на сайті).
  const notif = useQuery({
    queryKey: ['notifications', token],
    enabled: !!token,
    refetchInterval: 60_000,
    queryFn: () => api<{ hasUnseen: boolean }>('/account/notifications'),
  });

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.orange,
        tabBarInactiveTintColor: colors.gray500,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
        tabBarStyle: { borderTopColor: colors.gray200 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: ({ color }) => <House size={24} color={color} /> }} />
      <Tabs.Screen name="catalog" options={{ title: 'Catalogue', tabBarIcon: ({ color }) => <LayoutGrid size={24} color={color} /> }} />
      <Tabs.Screen name="service" options={{ title: 'Atelier', headerTitle: 'Prendre rendez-vous', ...blackHeader, tabBarIcon: ({ color }) => <Wrench size={24} color={color} /> }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Panier',
          tabBarIcon: ({ color }) => <ShoppingCart size={24} color={color} />,
          tabBarBadge: count > 0 ? (count > 99 ? '99+' : count) : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.brandRed, fontSize: 11 },
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Compte',
          headerTitle: 'Mon compte',
          ...blackHeader,
          tabBarIcon: ({ color }) => <User size={24} color={color} />,
          tabBarBadge: notif.data?.hasUnseen ? '' : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.brandRed, minWidth: 10, maxHeight: 10, borderRadius: 5 },
        }}
      />
    </Tabs>
  );
}
