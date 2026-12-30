import { useEffect } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { router } from 'expo-router';
import {
  AuthorizationStatus,
  deleteToken,
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  requestPermission,
} from '@react-native-firebase/messaging';
import { api } from '@/lib/api';
import { queryClient } from '@/lib/query';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';

type Message = Parameters<Parameters<typeof onMessage>[1]>[0];

let registeredToken: string | null = null;

/**
 * Firebase Messaging або null, якщо нативний Firebase не ініціалізовано
 * (Expo Go, збірка без google-services.json / GoogleService-Info.plist).
 * Тоді вимикаються лише пуші, а не весь додаток.
 */
function messagingOrNull() {
  try {
    return getMessaging();
  } catch (e) {
    console.warn('[push] Firebase is not available, push notifications are disabled', e);
    return null;
  }
}

/** Дозвіл на сповіщення: Android 13+ — системний POST_NOTIFICATIONS, iOS — запит APNs. */
async function askPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    if (Platform.Version < 33) return true;
    const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }
  // requestPermission позначено deprecated, але для iOS він досі робочий і не тягне окремої бібліотеки.
  const messaging = messagingOrNull();
  if (!messaging) return false;
  const status = await requestPermission(messaging);
  return status === AuthorizationStatus.AUTHORIZED || status === AuthorizationStatus.PROVISIONAL;
}

async function sendToken(token: string) {
  if (token === registeredToken) return;
  await api('/account/push-token', { body: { token, platform: Platform.OS } });
  registeredToken = token;
}

async function register() {
  try {
    const messaging = messagingOrNull();
    if (!messaging || !(await askPermission())) return;
    await sendToken(await getToken(messaging));
  } catch (e) {
    console.warn('[push] registration failed', e);
  }
}

/** Відв'язати пристрій від акаунта перед виходом (поки Bearer-токен ще дійсний). */
export async function unregisterPush() {
  const token = registeredToken;
  registeredToken = null;
  if (!token) return;
  // api() бере Bearer-токен синхронно, тож запит іде від імені поточного користувача.
  const request = api('/account/push-token', { method: 'DELETE', body: { token } }).catch(() => {});
  // Новий FCM-токен для наступного акаунта на цьому пристрої.
  await request;
  const messaging = messagingOrNull();
  if (messaging) await deleteToken(messaging).catch(() => {});
}

const isAppointment = (m: Message | null) => m?.data?.type === 'appointment';

function refreshAppointments() {
  void queryClient.invalidateQueries({ queryKey: ['appointments'] });
  void queryClient.invalidateQueries({ queryKey: ['notifications'] });
  void queryClient.invalidateQueries({ queryKey: ['messages'] });
}

/** Сповіщення з messageId вже лежить у розділі «Messages»; старі (без нього) — у записах. */
function openFromNotification(m: Message | null) {
  if (!isAppointment(m)) return;
  refreshAppointments();
  router.push(m?.data?.messageId ? '/messages' : '/account/appointments');
}

/** Підключається один раз у кореневому layout, коли навігатор уже змонтовано. */
export function usePushNotifications(enabled: boolean) {
  const token = useAuth((s) => s.token);

  // Реєстрація для кожного входу в акаунт.
  useEffect(() => {
    if (!enabled || !token) return;
    void register();
  }, [enabled, token]);

  useEffect(() => {
    if (!enabled) return;
    const messaging = messagingOrNull();
    if (!messaging) return;

    // Додаток запущено натисканням на сповіщення.
    getInitialNotification(messaging).then(openFromNotification).catch(() => {});

    // Коли додаток відкритий, FCM системне сповіщення не показує — показуємо тост.
    const offMessage = onMessage(messaging, (m) => {
      if (!isAppointment(m)) return;
      refreshAppointments();
      const text = m.notification?.body ?? m.notification?.title;
      if (text) toast(text, m.data?.status === 'REJECTED' ? 'error' : 'success');
    });
    const offOpened = onNotificationOpenedApp(messaging, openFromNotification);
    const offRefresh = onTokenRefresh(messaging, (t) => {
      if (useAuth.getState().token) sendToken(t).catch(() => {});
    });
    return () => {
      offMessage();
      offOpened();
      offRefresh();
    };
  }, [enabled]);
}
