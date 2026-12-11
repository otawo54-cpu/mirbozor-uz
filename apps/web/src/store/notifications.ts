import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  kind: 'tizim' | 'xarid' | 'vazifa' | 'daraja';
}

interface NotificationsState {
  items: AppNotification[];
  push: (title: string, body: string, kind?: AppNotification['kind']) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  clear: () => void;
}

const id = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const useNotifications = create<NotificationsState>()(
  persist(
    (set, get) => ({
      items: [
        {
          id: 'welcome',
          title: 'MIRBOZOR ga xush kelibsiz',
          body: "Bozorga kirish uchun «O'yinni boshlash» tugmasini bosing. Harakat: W A S D, kamera: sichqoncha, suhbat: E.",
          createdAt: new Date().toISOString(),
          read: false,
          kind: 'tizim',
        },
      ],
      push: (title, body, kind = 'tizim') =>
        set({
          items: [
            { id: id(), title, body, createdAt: new Date().toISOString(), read: false, kind },
            ...get().items,
          ].slice(0, 40),
        }),
      markAllRead: () => set({ items: get().items.map((item) => ({ ...item, read: true })) }),
      markRead: (target) => set({ items: get().items.map((item) => (item.id === target ? { ...item, read: true } : item)) }),
      clear: () => set({ items: [] }),
    }),
    { name: 'mirbozor.notifications', version: 1 },
  ),
);
