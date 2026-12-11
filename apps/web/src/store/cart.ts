import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartLine } from '@mirbozor/shared';

export interface CartState {
  lines: CartLine[];
  add: (productId: string, quantity?: number, max?: number) => void;
  setQuantity: (productId: string, quantity: number, max?: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],

      add: (productId, quantity = 1, max = 999) => {
        const lines = get().lines.slice();
        const existing = lines.find((line) => line.productId === productId);
        if (existing) {
          existing.quantity = Math.min(max, existing.quantity + quantity);
        } else {
          lines.push({ productId, quantity: Math.min(max, quantity) });
        }
        set({ lines });
      },

      setQuantity: (productId, quantity, max = 999) => {
        if (quantity <= 0) {
          set({ lines: get().lines.filter((line) => line.productId !== productId) });
          return;
        }
        set({
          lines: get().lines.map((line) =>
            line.productId === productId ? { ...line, quantity: Math.min(max, Math.round(quantity)) } : line,
          ),
        });
      },

      remove: (productId) => set({ lines: get().lines.filter((line) => line.productId !== productId) }),
      clear: () => set({ lines: [] }),
    }),
    { name: 'mirbozor.cart', version: 1 },
  ),
);
