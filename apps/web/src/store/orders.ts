import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Order, OrderItem, OrderStatus } from '@mirbozor/shared';
import { apiRequest } from '@/lib/api';

/** Serverga yuboriladigan minimal qator — narxni server o'zi hisoblaydi. */
export interface RemoteLine {
  productId: string;
  quantity: number;
}

interface OrdersState {
  /** Hisobsiz (lokal) buyurtmalar — localStorage'da saqlanadi. */
  orders: Order[];
  /** Serverdan kelgan buyurtmalar — sessiya davomida keshlanadi. */
  remoteOrders: Order[];
  remoteLoading: boolean;
  remoteError: string | null;
  placeOrder: (items: OrderItem[], total: number) => Order;
  setStatus: (id: string, status: OrderStatus) => void;
  cancel: (id: string) => void;
  placeRemote: (lines: RemoteLine[]) => Promise<Order>;
  loadRemote: () => Promise<void>;
}

const makeId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const useOrders = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: [],
      remoteOrders: [],
      remoteLoading: false,
      remoteError: null,

      placeOrder: (items, total) => {
        const order: Order = {
          id: makeId(),
          buyerId: 'local',
          items,
          total,
          status: 'yangi',
          // Haqiqiy to'lov hali ulanmagan — barcha buyurtmalar test rejimida.
          test: true,
          createdAt: new Date().toISOString(),
        };
        set({ orders: [order, ...get().orders] });
        return order;
      },

      setStatus: (id, status) =>
        set({ orders: get().orders.map((order) => (order.id === id ? { ...order, status } : order)) }),

      cancel: (id) =>
        set({
          orders: get().orders.map((order) =>
            order.id === id && order.status === 'yangi' ? { ...order, status: 'bekor_qilingan' } : order,
          ),
        }),

      /** Buyurtmani serverga yaratadi; summa va qoldiq serverda tekshiriladi. */
      placeRemote: async (lines) => {
        try {
          const data = await apiRequest<{ order: Order }>('/api/orders', {
            method: 'POST',
            body: { items: lines },
          });
          set({ remoteOrders: [data.order, ...get().remoteOrders], remoteError: null });
          return data.order;
        } catch (error) {
          set({ remoteError: error instanceof Error ? error.message : "Buyurtma yaratilmadi" });
          throw error;
        }
      },

      loadRemote: async () => {
        set({ remoteLoading: true, remoteError: null });
        try {
          const data = await apiRequest<{ orders: Order[] }>('/api/orders');
          set({ remoteOrders: data.orders, remoteLoading: false });
        } catch (error) {
          set({
            remoteLoading: false,
            remoteError: error instanceof Error ? error.message : "Buyurtmalarni yuklab bo'lmadi",
          });
        }
      },
    }),
    {
      name: 'mirbozor.orders',
      version: 1,
      // Server buyurtmalari keshi saqlanmaydi — har safar yangilanadi.
      partialize: (state) => ({ orders: state.orders }),
    },
  ),
);
