import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from './storage';

// Як CartContext на сайті: кошик живе на пристрої. Ціни на замовленні перераховує сервер.
export type CartItem = {
  id: number;
  slug?: string;
  title: string;
  price: number;
  image?: string;
  description?: string;
  qty: number;
  /** Кількість у магазині (quantityStore). Якщо qty більша — «Livraison sous 5 à 10 jours.» */
  productQuantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  increment: (id: number) => void;
  decrement: (id: number) => void;
  setQty: (id: number, qty: number) => void;
  remove: (id: number) => void;
  updatePrices: (prices: Record<number, number>) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, qty = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.id === item.id);
          if (existing) {
            return { items: s.items.map((i) => (i.id === item.id ? { ...i, ...item, qty: i.qty + qty } : i)) };
          }
          return { items: [...s.items, { ...item, qty }] };
        }),
      increment: (id) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)) })),
      decrement: (id) =>
        set((s) => ({
          items: s.items.flatMap((i) => (i.id !== id ? [i] : i.qty <= 1 ? [] : [{ ...i, qty: i.qty - 1 }])),
        })),
      setQty: (id, qty) =>
        set((s) => ({ items: s.items.flatMap((i) => (i.id !== id ? [i] : qty <= 0 ? [] : [{ ...i, qty }])) })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      updatePrices: (prices) =>
        set((s) => ({ items: s.items.map((i) => (prices[i.id] != null ? { ...i, price: prices[i.id] } : i)) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'cart:v1', storage: persistStorage },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.qty, 0);
export const cartTotal = (items: CartItem[]) => +items.reduce((n, i) => n + i.qty * i.price, 0).toFixed(2);
