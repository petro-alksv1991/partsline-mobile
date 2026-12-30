import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ClientMessage } from '@/lib/types';
import { useAuth } from '@/store/auth';

const ENDPOINT = '/account/messages';
type Response = { messages: ClientMessage[]; unread: number };

/** Повідомлення від гаража (підтвердження, відмови, нагадування — той самий текст, що в SMS). */
export function useMessages() {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: ['messages', token],
    enabled: !!token,
    refetchInterval: 60_000,
    queryFn: () => api<Response>(ENDPOINT),
  });
}

export function useUnreadMessages() {
  const token = useAuth((s) => s.token);
  const q = useMessages();
  return token ? (q.data?.unread ?? 0) : 0;
}

/** Поки екран повідомлень у фокусі, нові повідомлення позначаються прочитаними. */
export function useMarkMessagesRead() {
  const qc = useQueryClient();
  const unread = useUnreadMessages();

  useFocusEffect(
    useCallback(() => {
      if (!unread) return;
      api(ENDPOINT, { method: 'POST' })
        .then(() => qc.setQueriesData<Response>({ queryKey: ['messages'] }, (d) => (d ? { ...d, unread: 0 } : d)))
        .catch(() => {});
    }, [unread, qc]),
  );
}
