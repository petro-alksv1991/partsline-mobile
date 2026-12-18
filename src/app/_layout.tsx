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

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const hydrated = useAuth((s) => s.hydrated);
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
              <Stack.Screen name="vehicle" options={{ title: 'Mon véhicule', presentation: 'modal' }} />
              <Stack.Screen name="checkout" options={{ title: 'Commande' }} />
              <Stack.Screen name="service" options={{ title: 'Prendre rendez-vous' }} />
              <Stack.Screen name="messages" options={{ title: 'Messages' }} />
              <Stack.Screen name="auth/login" options={{ title: 'Connexion' }} />
              <Stack.Screen name="auth/register" options={{ title: 'Inscription' }} />
              <Stack.Screen name="auth/forgot" options={{ title: 'Mot de passe oublié' }} />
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
