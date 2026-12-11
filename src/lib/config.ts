import Constants from 'expo-constants';

const LOCAL_API_PORT = 3000;

/** У режимі розробки: той самий хост, з якого Metro віддає бандл (IP комп'ютера), порт Next.js. */
function devApiUrl(): string {
  const host = Constants.expoConfig?.hostUri?.split(':')[0] || 'localhost';
  return `http://${host}:${LOCAL_API_PORT}`;
}

// Адреса сервера. Пріоритет: EXPO_PUBLIC_API_URL → у dev локальний сервер на комп'ютері розробника → partsline.net.
export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL || (__DEV__ ? devApiUrl() : 'https://partsline.net')
).replace(/\/$/, '');

/** Абсолютна адреса картинки: S3-посилання лишаються як є, відносні — від сервера. */
export function imageUrl(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith('//')) return `https:${src}`;
  return `${API_URL}${src.startsWith('/') ? '' : '/'}${src}`;
}
