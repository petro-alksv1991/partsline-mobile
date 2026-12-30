import { Tabs } from 'expo-router';
import { colors } from '@/lib/theme';
import { useAuth } from '@/store/auth';
import { useT } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';

const lightHeader = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.headerBg },
  headerTintColor: colors.gray900,
  headerTitleStyle: { fontWeight: '600' as const },
  headerShadowVisible: false,
};

export default function TabsLayout() {
  // Новий дизайн кабінету (без шапки) — лише для залогінених; гість бачить звичну шапку.
  const loggedIn = useAuth((s) => !!s.token);
  const t = useT(commonMessages);

  return (
    // Власний таб-бар Tabs не показує: спільна панель AppTabBar живе в кореневому layout,
    // щоб бути видимою і на екранах поза вкладками.
    <Tabs tabBar={() => null} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: t('tabHome') }} />
      <Tabs.Screen name="catalog" options={{ title: t('tabCatalog') }} />
      <Tabs.Screen name="garage" options={{ title: t('tabGarage'), ...lightHeader }} />
      <Tabs.Screen name="cart" options={{ title: t('tabCart') }} />
      <Tabs.Screen name="account" options={{ title: t('tabAccount'), ...(loggedIn ? {} : { headerTitle: t('tabAccount'), ...lightHeader }) }} />
    </Tabs>
  );
}
