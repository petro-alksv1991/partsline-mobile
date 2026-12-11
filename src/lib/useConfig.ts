import { useQuery } from '@tanstack/react-query';
import { api } from './api';
import type { Contact } from './types';

export function useConfig() {
  return useQuery({
    queryKey: ['config'],
    staleTime: 10 * 60_000,
    queryFn: () => api<{ contact: Contact | null; deliveryPrice: number; stripePublishableKey: string | null }>('/config'),
  });
}
