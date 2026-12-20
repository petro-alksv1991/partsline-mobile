import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api';
import { useLang } from '@/i18n';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 30 * 60_000,
      retry: (count, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 2,
    },
  },
});

// Дані з API залежать від мови (переклади з адмінки), тож після її зміни
// активні запити перезавантажуються, а решта — при наступному відкритті екрана.
useLang.subscribe((state, prev) => {
  if (state.lang !== prev.lang) queryClient.invalidateQueries();
});
