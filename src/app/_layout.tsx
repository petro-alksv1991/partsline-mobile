import { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/query';
import { colors } from '@/lib/theme';
import { useAuth } from '@/store/auth';
import { Toast } from '@/components/Toast';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const hydrated = useAuth((s) => s.hydrated);

  useEffect(() => {
    useAuth.getState().hydrate();
  }, []);

  useEffect(() => {
    if (hydrated) SplashScreen.hideAsync().catch(() => {});
  }, [hydrated]);

  if (!hydrated) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.black },
              headerTintColor: colors.white,
              headerTitleStyle: { fontWeight: '600' },
              headerBackButtonDisplayMode: 'minimal',
              contentStyle: { backgroundColor: colors.white },
              animation: Platform.OS === 'android' ? 'slide_from_right' : 'default',
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="search" options={{ headerShown: false, animation: 'fade' }} />
            <Stack.Screen name="vehicle" options={{ title: 'Mon véhicule', presentation: 'modal' }} />
            <Stack.Screen name="checkout" options={{ title: 'Commande' }} />
            <Stack.Screen name="auth/login" options={{ title: 'Connexion' }} />
            <Stack.Screen name="auth/register" options={{ title: 'Inscription' }} />
            <Stack.Screen name="auth/forgot" options={{ title: 'Mot de passe oublié' }} />
          </Stack>
          <Toast />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
