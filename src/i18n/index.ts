import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from '@/store/storage';

/**
 * Мови інтерфейсу. Мова йде в API (Accept-Language): назви категорій, послуг і категорій
 * обслуговування сервер перекладає з адмінки, без перекладу — французькі. Товари не перекладаються.
 */
export type Lang = 'fr' | 'uk' | 'pl' | 'ro';

export const DEFAULT_LANG: Lang = 'fr';

export const LANGUAGES: { code: Lang; short: string; name: string; locale: string }[] = [
  { code: 'fr', short: 'FR', name: 'Français', locale: 'fr-FR' },
  { code: 'uk', short: 'UA', name: 'Українська', locale: 'uk-UA' },
  { code: 'pl', short: 'PL', name: 'Polski', locale: 'pl-PL' },
  { code: 'ro', short: 'RO', name: 'Română', locale: 'ro-RO' },
];

type LangState = { lang: Lang; setLang: (lang: Lang) => void };

export const useLang = create<LangState>()(
  persist(
    (set) => ({
      lang: DEFAULT_LANG,
      setLang: (lang) => set({ lang }),
    }),
    { name: 'partsline_lang', storage: persistStorage },
  ),
);

/** BCP-47 локаль поточної мови — для Intl / toLocaleDateString. */
export const localeOf = (lang: Lang) => LANGUAGES.find((l) => l.code === lang)?.locale ?? 'fr-FR';
export const useLocale = () => localeOf(useLang((s) => s.lang));
export const currentLocale = () => localeOf(useLang.getState().lang);

/**
 * Словник одного розділу: французький — еталон (від нього беруться ключі),
 * інші мови мусять мати ті самі ключі (перевіряє TypeScript).
 */
export type Messages<K extends string = string> = { fr: Record<K, string> } & Record<Exclude<Lang, 'fr'>, Record<K, string>>;

export function defineMessages<K extends string>(fr: Record<K, string>, others: Record<Exclude<Lang, 'fr'>, Record<K, string>>): Messages<K> {
  return { fr, ...others };
}

export type Params = Record<string, string | number | null | undefined>;

/** Форма множини: fr — one/other, uk/pl — one/few/many, ro — one/few/other. */
export function pluralForm(lang: Lang, n: number): 'one' | 'few' | 'many' | 'other' {
  const abs = Math.abs(n);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  switch (lang) {
    case 'fr':
      return abs < 2 ? 'one' : 'other';
    case 'uk':
      if (mod10 === 1 && mod100 !== 11) return 'one';
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'few';
      return 'many';
    case 'pl':
      if (abs === 1) return 'one';
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'few';
      return 'many';
    case 'ro':
      if (abs === 1) return 'one';
      if (abs === 0 || (mod100 >= 1 && mod100 <= 19)) return 'few';
      return 'other';
  }
}

function interpolate(text: string, params?: Params) {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (params[k] != null ? String(params[k]) : m));
}

export type Translator<K extends string> = {
  (key: K, params?: Params): string;
  /**
   * Множина: шукає `${base}_${form}` (one/few/many/other), далі `${base}_other`, далі `${base}`.
   * Параметр {count} підставляється автоматично.
   */
  plural: (base: string, count: number, params?: Params) => string;
  lang: Lang;
  locale: string;
};

export function makeTranslator<K extends string>(messages: Messages<K>, lang: Lang): Translator<K> {
  const dict = messages[lang] as Record<string, string>;
  const fallback = messages.fr as Record<string, string>;
  const get = (key: string) => dict[key] ?? fallback[key];
  const t = ((key: K, params?: Params) => interpolate(get(key) ?? key, params)) as Translator<K>;
  t.plural = (base, count, params) => {
    const form = pluralForm(lang, count);
    const text = get(`${base}_${form}`) ?? get(`${base}_other`) ?? get(`${base}_many`) ?? get(base) ?? base;
    return interpolate(text, { count, ...params });
  };
  t.lang = lang;
  t.locale = localeOf(lang);
  return t;
}

/** Хук перекладу для компонента: перерендерює компонент при зміні мови. */
export function useT<K extends string>(messages: Messages<K>): Translator<K> {
  const lang = useLang((s) => s.lang);
  return cachedTranslator(messages, lang);
}

// Стабільна функція t на пару (словник, мова) — безпечно класти в залежності ефектів.
const cache = new WeakMap<object, Partial<Record<Lang, Translator<any>>>>();
function cachedTranslator<K extends string>(messages: Messages<K>, lang: Lang): Translator<K> {
  let byLang = cache.get(messages);
  if (!byLang) cache.set(messages, (byLang = {}));
  return (byLang[lang] ??= makeTranslator(messages, lang));
}

/** Переклад поза компонентами (тости, помилки, обробники подій) — за поточною мовою. */
export function translate<K extends string>(messages: Messages<K>, key: K, params?: Params): string {
  return cachedTranslator(messages, useLang.getState().lang)(key, params);
}
