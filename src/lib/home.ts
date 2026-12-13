import { queryOptions } from '@tanstack/react-query';
import { api } from './api';
import type { CategoryNode, Contact } from './types';

/** Дані головного екрана. Спільні для екрана і для завантаження при старті. */
export const homeQuery = queryOptions({
  queryKey: ['home'],
  queryFn: () => api<{ categories: CategoryNode[]; contact: Contact | null }>('/home'),
});

/** Ширина картинки категорії на головному екрані (dp). */
export const HOME_CATEGORY_IMAGE_WIDTH = 200;
