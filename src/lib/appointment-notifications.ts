import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';

const ENDPOINT = '/account/notifications';

/** Крапка «нові відповіді щодо записів»: підтверджені/відхилені записи, яких клієнт ще не бачив. */
export function useAppointmentNotification() {
  const token = useAuth((s) => s.token);
  const q = useQuery({
    queryKey: ['notifications', token],
    enabled: !!token,
    refetchInterval: 60_000,
    queryFn: () => api<{ hasUnseen: boolean }>(ENDPOINT),
  });
  return !!token && !!q.data?.hasUnseen;
}

/**
 * Викликати на екрані, де клієнт бачить свої записи: поки екран у фокусі,
 * нові рішення позначаються переглянутими і крапка зникає.
 */
export function useMarkAppointmentNotificationsSeen() {
  const qc = useQueryClient();
  const hasUnseen = useAppointmentNotification();

  useFocusEffect(
    useCallback(() => {
      if (!hasUnseen) return;
      api(ENDPOINT, { method: 'POST' })
        .then(() => qc.setQueriesData({ queryKey: ['notifications'] }, { hasUnseen: false }))
        .catch(() => {});
    }, [hasUnseen, qc]),
  );
}
