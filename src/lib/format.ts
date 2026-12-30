import { useLang } from '@/i18n';
import { DATE_NAMES } from '@/i18n/messages/common';

/** 1234.5 → "1 234,50 €" (як toLocaleString('fr-FR') на сайті). */
export function formatPrice(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '—';
  const fixed = Math.abs(value).toFixed(2);
  const [int, dec] = fixed.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${value < 0 ? '-' : ''}${grouped},${dec} €`;
}

/** Як getQuantity на сайті: понад 10 показуємо «10+». */
export function stockQty(quantity: number): string {
  return quantity > 10 ? '10+' : String(quantity);
}

// Назви днів/місяців — за поточною мовою інтерфейсу (компонент, що їх показує, має викликати useT, щоб перерендеритись).
const names = () => DATE_NAMES[useLang.getState().lang];

const pad = (n: number) => String(n).padStart(2, '0');

export function formatDate(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

export function formatDateTime(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return `${formatDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatTime(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatLongDate(d: Date): string {
  const n = names();
  return `${n.days[d.getDay()]} ${d.getDate()} ${n.months[d.getMonth()]} ${d.getFullYear()}`;
}

export function dayShort(d: Date) {
  return names().daysShort[d.getDay()];
}

export function monthShort(d: Date) {
  return names().months[d.getMonth()];
}

/** YYYY-MM-DD у локальному часі. */
export function ymd(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
