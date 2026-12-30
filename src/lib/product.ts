import type { ProductMessageKey } from '@/i18n/messages/product';
import type { Manufacturer } from './types';

/** Підписи сторони встановлення: enum з API → ключ перекладу (productMessages). */
export const PRODUCT_SIDE_LABEL_KEYS: Record<string, ProductMessageKey> = {
  FRONT_LEFT: 'sideFrontLeft',
  FRONT_RIGHT: 'sideFrontRight',
  REAR_LEFT: 'sideRearLeft',
  REAR_RIGHT: 'sideRearRight',
  REAR: 'sideRear',
  FRONT: 'sideFront',
  LEFT: 'sideLeft',
  RIGHT: 'sideRight',
};

export const PRODUCT_SIDE_IMAGES: Record<string, number> = {
  FRONT_LEFT: require('@/assets/images/parties/FRONT_LEFT.png'),
  FRONT_RIGHT: require('@/assets/images/parties/FRONT_RIGHT.png'),
  REAR_LEFT: require('@/assets/images/parties/REAR_LEFT.png'),
  REAR_RIGHT: require('@/assets/images/parties/REAR_RIGHT.png'),
  REAR: require('@/assets/images/parties/REAR.png'),
  FRONT: require('@/assets/images/parties/FRONT.png'),
  LEFT: require('@/assets/images/parties/LEFT.png'),
  RIGHT: require('@/assets/images/parties/RIGHT.png'),
};

/** «Привид»: 0 € або немає ні в магазині, ні на складі (виготовлення на замовлення). */
export const isPhantom = (p: { price: number; quantityStock: number; quantityStore: number }) =>
  p.price === 0 || (p.quantityStock === 0 && p.quantityStore === 0);

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Як lib/manufacturer-match.ts: шукає виробника в назві або описі, довша назва має пріоритет. */
export function createManufacturerMatcher(manufacturers: readonly Manufacturer[]) {
  const needles: { needle: string; m: Manufacturer; index: number }[] = [];
  manufacturers.forEach((m, index) => {
    const name = m.name.trim();
    if (!name) return;
    needles.push({ needle: name, m, index });
    const alias = name.match(/^(.*?)\s*\((.*?)\)\s*$/);
    if (alias) {
      if (alias[1].trim()) needles.push({ needle: alias[1].trim(), m, index });
      if (alias[2].trim()) needles.push({ needle: alias[2].trim(), m, index });
    }
  });
  if (!needles.length) return () => null;
  const byNeedle = new Map<string, Manufacturer>();
  for (const n of needles) if (!byNeedle.has(n.needle.toLowerCase())) byNeedle.set(n.needle.toLowerCase(), n.m);
  const sorted = [...needles].sort((a, b) => b.needle.length - a.needle.length || a.index - b.index);
  // Межі слова без \p{L} lookbehind (Hermes): власна перевірка сусідніх символів.
  const pattern = new RegExp(sorted.map((n) => escapeRegExp(n.needle)).join('|'), 'gi');
  const isWordChar = (ch: string | undefined) => !!ch && /[0-9A-Za-zÀ-ÖØ-öø-ÿ]/.test(ch);

  return (title?: string | null, description?: string | null): Manufacturer | null => {
    for (const source of [title, description]) {
      if (!source) continue;
      pattern.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(source))) {
        const before = source[match.index - 1];
        const after = source[match.index + match[0].length];
        if (!isWordChar(before) && !isWordChar(after)) return byNeedle.get(match[0].toLowerCase()) ?? null;
        pattern.lastIndex = match.index + 1;
      }
    }
    return null;
  };
}

const LOGO_BASE = 'https://raw.githubusercontent.com/filippofilip95/car-logos-dataset/master/logos/thumb';
const BRAND_SLUGS: Record<string, string> = {
  abarth: 'abarth', 'alfa romeo': 'alfa-romeo', alfaromeo: 'alfa-romeo', alpine: 'alpine', audi: 'audi',
  bentley: 'bentley', bmw: 'bmw', bugatti: 'bugatti', buick: 'buick', cadillac: 'cadillac', chevrolet: 'chevrolet',
  chrysler: 'chrysler', citroen: 'citroen', cupra: 'cupra', dacia: 'dacia', daewoo: 'daewoo', daihatsu: 'daihatsu',
  dodge: 'dodge', ds: 'ds', 'ds automobiles': 'ds', ferrari: 'ferrari', fiat: 'fiat', ford: 'ford', honda: 'honda',
  hummer: 'hummer', hyundai: 'hyundai', infiniti: 'infiniti', isuzu: 'isuzu', iveco: 'iveco', jaguar: 'jaguar',
  jeep: 'jeep', kia: 'kia', lada: 'lada', lamborghini: 'lamborghini', lancia: 'lancia', 'land rover': 'land-rover',
  landrover: 'land-rover', lexus: 'lexus', lotus: 'lotus', maserati: 'maserati', mazda: 'mazda', mclaren: 'mclaren',
  mercedes: 'mercedes-benz', 'mercedes benz': 'mercedes-benz', 'mercedes-benz': 'mercedes-benz', mini: 'mini',
  mitsubishi: 'mitsubishi', nissan: 'nissan', opel: 'opel', peugeot: 'peugeot', porsche: 'porsche', renault: 'renault',
  rollsroyce: 'rolls-royce', 'rolls-royce': 'rolls-royce', 'rolls royce': 'rolls-royce', rover: 'rover', saab: 'saab',
  seat: 'seat', skoda: 'skoda', smart: 'smart', ssangyong: 'ssangyong', subaru: 'subaru', suzuki: 'suzuki',
  tesla: 'tesla', toyota: 'toyota', volkswagen: 'volkswagen', vw: 'volkswagen', volvo: 'volvo',
};

/** Логотип марки авто (як lib/vehicle-brand-logo.ts). */
export function vehicleBrandLogoUrl(mfrName?: string | null): string | null {
  if (!mfrName) return null;
  const key = mfrName
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const lookup = (k: string) => BRAND_SLUGS[k] ?? BRAND_SLUGS[k.replace(/-/g, ' ')];
  let slug = lookup(key);
  // Довільний текст на кшталт «Audi Q8» або «Land Rover Evoque»: марка — перші слова.
  const words = key.split(' ');
  for (let n = Math.min(3, words.length - 1); !slug && n > 0; n--) slug = lookup(words.slice(0, n).join(' '));
  return slug ? `${LOGO_BASE}/${slug}.png` : null;
}
