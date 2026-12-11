import { create } from 'zustand';

type ToastState = {
  message: string | null;
  tone: 'success' | 'error';
  key: number;
  show: (message: string, tone?: 'success' | 'error') => void;
  hide: () => void;
};

export const useToast = create<ToastState>((set) => ({
  message: null,
  tone: 'success',
  key: 0,
  show: (message, tone = 'success') => set((s) => ({ message, tone, key: s.key + 1 })),
  hide: () => set({ message: null }),
}));

export const toast = (message: string, tone: 'success' | 'error' = 'success') => useToast.getState().show(message, tone);
