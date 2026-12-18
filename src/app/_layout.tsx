import { useCallback, useState } from 'react';
import { Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/query';
import { colors } from '@/lib/theme';
import { useStartup } from '@/lib/startup';
import { usePushNotifications } from '@/lib/push';
import { useAuth } from '@/store/auth';
import { StartupScreen } from '@/components/StartupScreen';
import { Toast } from '@/components/Toast';
import { AppTabBar } from '@/components/AppTabBar';
import { useT } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const hydrated = useAuth((s) => s.hydrated);
  const t = useT(commonMessages);
  // StartupScreen ховає нативний сплеш, щойно покаже свою картинку.
  const { progress, ready } = useStartup();
  const [loading, setLoading] = useState(true);
  const onLoaded = useCallback(() => setLoading(false), []);
  // Навігатор з'являється після гідратації — тоді ж можна відкривати екран зі сповіщення.
  usePushNotifications(hydrated);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" />
          {hydrated ? (
            <View style={{ flex: 1, backgroundColor: colors.appBg }}>
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: colors.headerBg },
                headerTintColor: colors.gray900,
                headerTitleStyle: { fontWeight: '600' },
                headerBackButtonDisplayMode: 'minimal',
                contentStyle: { backgroundColor: colors.appBg },
                animation: Platform.OS === 'android' ? 'slide_from_right' : 'default',
              }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="search" options={{ headerShown: false, animation: 'fade' }} />
              <Stack.Screen name="vehicle" options={{ title: t('titleVehicle'), presentation: 'modal' }} />
              <Stack.Screen name="checkout" options={{ title: t('titleCheckout') }} />
              <Stack.Screen name="service" options={{ title: t('titleService') }} />
              <Stack.Screen name="messages" options={{ title: t('titleMessages') }} />
              <Stack.Screen name="auth/login" options={{ title: t('titleLogin') }} />
              <Stack.Screen name="auth/register" options={{ title: t('titleRegister') }} />
              <Stack.Screen name="auth/forgot" options={{ title: t('titleForgot') }} />
            </Stack>
            {/* Панель вкладок під усіма екранами, а не лише всередині (tabs). */}
            <AppTabBar />
            </View>
          ) : null}
          <Toast />
          {loading ? <StartupScreen progress={progress} ready={ready} onFinish={onLoaded} /> : null}
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
