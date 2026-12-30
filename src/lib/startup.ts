import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { imageSource } from './config';
import { HOME_CATEGORY_IMAGE_WIDTH, homeQuery } from './home';
import { queryClient } from './query';
import { useAuth } from '@/store/auth';
import { useCart } from '@/store/cart';
import { useVehicle } from '@/store/vehicle';
import { useLang } from '@/i18n';

// Якщо мережа повільна або недоступна, не тримаємо людину на екрані завантаження довше за це:
// головний екран сам покаже помилку або докачає дані.
const MAX_WAIT_MS = 10_000;

type PersistedStore = { persist: { hasHydrated: () => boolean; onFinishHydration: (cb: () => void) => () => void } };

const whenHydrated = (store: PersistedStore) =>
  new Promise<void>((resolve) => {
    if (store.persist.hasHydrated()) return resolve();
    const unsub = store.persist.onFinishHydration(() => {
      unsub();
      resolve();
    });
  });

/**
 * Що застосунок робить під час старту, з прогресом 0..1:
 * сесія з SecureStore, кошик і авто з AsyncStorage, дані головного екрана, картинки категорій.
 */
export function useStartup() {
  const [done, setDone] = useState(0);
  const [total, setTotal] = useState(4);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const step = () => !cancelled && setDone((n) => n + 1);

    const run = async () => {
      const local = [
        useAuth.getState().hydrate().then(step),
        whenHydrated(useCart).then(step),
        whenHydrated(useVehicle).then(step),
      ];

      // Головну вантажимо вже збереженою мовою, щоб не тягнути її двічі.
      const home = whenHydrated(useLang)
        .then(() => queryClient.fetchQuery(homeQuery))
        .then((data) => {
          const sources = data.categories
            .map((c) => imageSource(c.image, HOME_CATEGORY_IMAGE_WIDTH))
            .filter((s) => s?.uri != null);
          if (!cancelled) setTotal((t) => t + sources.length);
          step();
          return Promise.all(
            sources.map((s) => Image.prefetch(s!.uri!, { headers: s!.headers }).catch(() => false).then(step)),
          );
        })
        .catch(step); // без мережі — далі, головний екран покаже помилку

      await Promise.all([...local, home]);
    };

    const timeout = new Promise<void>((resolve) => setTimeout(resolve, MAX_WAIT_MS));
    Promise.race([run(), timeout]).finally(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
    };
  }, []);

  return { progress: ready ? 1 : Math.min(done / total, 1), ready };
}
