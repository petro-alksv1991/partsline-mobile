import { API_URL } from './config';
import { useAuth } from '@/store/auth';
import { getDeviceId } from '@/store/device';
import { translate, useLang } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';

export class ApiError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | undefined | null | (string | number)[]>;
  signal?: AbortSignal;
  auth?: boolean;
};

function buildQuery(query: Options['query']) {
  if (!query) return '';
  const params: string[] = [];
  for (const [key, value] of Object.entries(query)) {
    if (value == null || value === '') continue;
    const values = Array.isArray(value) ? value : [value];
    for (const v of values) params.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return params.length ? `?${params.join('&')}` : '';
}

/**
 * Запит до мобільного API сервера (/api/m/...). Помилки — ApiError з повідомленням сервера.
 * Accept-Language — мова додатку: сервер віддає перекладені з адмінки назви (категорії, послуги,
 * категорії обслуговування), а де перекладу немає — французькі.
 */
export async function api<T = any>(path: string, options: Options = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json', 'Accept-Language': useLang.getState().lang };
  const token = useAuth.getState().token;
  if (token && options.auth !== false) headers.Authorization = `Bearer ${token}`;
  headers['X-Device-Id'] = await getDeviceId();
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/m${path}${buildQuery(options.query)}`, {
      method: options.method ?? (options.body !== undefined ? 'POST' : 'GET'),
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') throw e;
    throw new ApiError(translate(commonMessages, 'connectionError'), 0);
  }

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (response.status === 401 && token) {
    // Сесія закінчилась — виходимо локально.
    useAuth.getState().signOutLocal();
  }

  if (!response.ok || (data && data.ok === false)) {
    const message = data?.error || data?.message || translate(commonMessages, 'serverError');
    throw new ApiError(message, response.status, data);
  }
  return data as T;
}
