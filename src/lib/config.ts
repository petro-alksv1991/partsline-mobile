// Адреса сервера. Перевизначається змінною EXPO_PUBLIC_API_URL (напр. http://192.168.1.10:3000 для розробки).
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://partsline.net').replace(/\/$/, '');

/** Абсолютна адреса картинки: S3-посилання лишаються як є, відносні — від сервера. */
export function imageUrl(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith('//')) return `https:${src}`;
  return `${API_URL}${src.startsWith('/') ? '' : '/'}${src}`;
}
