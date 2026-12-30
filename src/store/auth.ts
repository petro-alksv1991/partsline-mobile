import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type Role = 'ADMIN' | 'USER' | 'USER_PRO';

export type User = {
  id: string;
  email: string;
  role: Role;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  companyName: string | null;
  vatNumber: string | null;
};

const TOKEN_KEY = 'partsline_token';
const USER_KEY = 'partsline_user';

// SecureStore (Keychain / Keystore) на телефонах, AsyncStorage — лише для web-перегляду.
const secure = {
  get: (k: string) => (Platform.OS === 'web' ? AsyncStorage.getItem(k) : SecureStore.getItemAsync(k)),
  set: (k: string, v: string) => (Platform.OS === 'web' ? AsyncStorage.setItem(k, v) : SecureStore.setItemAsync(k, v)),
  del: (k: string) => (Platform.OS === 'web' ? AsyncStorage.removeItem(k) : SecureStore.deleteItemAsync(k)),
};

type AuthState = {
  token: string | null;
  user: User | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  signIn: (token: string, user: User) => Promise<void>;
  setUser: (user: User) => void;
  signOutLocal: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,
  hydrate: async () => {
    try {
      const [token, user] = await Promise.all([secure.get(TOKEN_KEY), AsyncStorage.getItem(USER_KEY)]);
      set({ token: token ?? null, user: token && user ? (JSON.parse(user) as User) : null, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
  signIn: async (token, user) => {
    set({ token, user });
    await Promise.all([secure.set(TOKEN_KEY, token), AsyncStorage.setItem(USER_KEY, JSON.stringify(user))]);
  },
  setUser: (user) => {
    set({ user });
    AsyncStorage.setItem(USER_KEY, JSON.stringify(user)).catch(() => {});
  },
  signOutLocal: () => {
    set({ token: null, user: null });
    secure.del(TOKEN_KEY).catch(() => {});
    AsyncStorage.removeItem(USER_KEY).catch(() => {});
  },
}));
