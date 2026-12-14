import { Tabs } from 'expo-router';
import { colors } from '@/lib/theme';
import { useAuth } from '@/store/auth';

const blackHeader = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.black },
  headerTintColor: colors.white,
  headerTitleStyle: { fontWeight: '600' as const },
  headerShadowVisible: false,
};

export default function TabsLayout() {
  // Новий дизайн кабінету (без шапки) — лише для залогінених; гість бачить звичну чорну шапку.
  const loggedIn = useAuth((s) => !!s.token);

  return (
    // Власний таб-бар Tabs не показує: спільна панель AppTabBar живе в кореневому layout,
    // щоб бути видимою і на екранах поза вкладками.
    <Tabs tabBar={() => null} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="catalog" options={{ title: 'Catalogue' }} />
      <Tabs.Screen name="garage" options={{ title: 'Mon garage', ...blackHeader }} />
      <Tabs.Screen name="cart" options={{ title: 'Panier' }} />
      <Tabs.Screen name="account" options={{ title: 'Mon compte', ...(loggedIn ? {} : { headerTitle: 'Mon compte', ...blackHeader }) }} />
    </Tabs>
  );
}
