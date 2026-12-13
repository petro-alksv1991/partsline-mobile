import { PixelRatio } from 'react-native';
import type { ImageSource } from 'expo-image';

// Адреса сервера. Перевизначається змінною EXPO_PUBLIC_API_URL (напр. http://192.168.1.10:3000 для розробки).
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://partsline.net').replace(/\/$/, '');

/** Абсолютна адреса картинки: S3-посилання лишаються як є, відносні — від сервера. */
export function imageUrl(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith('//')) return `https:${src}`;
  return `${API_URL}${src.startsWith('/') ? '' : '/'}${src}`;
}

// Ширини, які приймає оптимізатор Next (/_next/image): imageSizes + deviceSizes за замовчуванням.
// Будь-яка інша ширина повертає 400.
const NEXT_WIDTHS = [32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];

// Хости з images.remotePatterns у next.config.mjs сайту: DigitalOcean Spaces (прод) і MinIO (dev).
const OPTIMIZABLE_HOST = /^https?:\/\/([^/]+\.digitaloceanspaces\.com|localhost:9000)\//i;

/**
 * Джерело картинки для expo-image, зменшене сервером під розмір на екрані.
 * Оригінали в S3 важать до кількох МБ; оптимізатор Next віддає webp потрібної ширини (кілька КБ)
 * і кешує результат. SVG/GIF та сторонні хости вантажаться як є.
 * @param width ширина картинки на екрані в dp.
 */
export function imageSource(src: string | null | undefined, width: number): ImageSource | undefined {
  const uri = imageUrl(src);
  if (!uri || !src) return undefined;
  const optimizable = (OPTIMIZABLE_HOST.test(uri) || !/^(https?:)?\/\//i.test(src)) && !/\.(svg|gif)(\?|$)/i.test(uri);
  if (!optimizable) return { uri };
  const px = PixelRatio.getPixelSizeForLayoutSize(width);
  const w = NEXT_WIDTHS.find((n) => n >= px) ?? NEXT_WIDTHS[NEXT_WIDTHS.length - 1];
  const url = /^https?:\/\//i.test(src) || src.startsWith('//') ? uri : uri.slice(API_URL.length);
  return {
    uri: `${API_URL}/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`,
    headers: { Accept: 'image/webp,image/*;q=0.8' },
  };
}
