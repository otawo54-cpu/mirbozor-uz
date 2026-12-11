import { create } from 'zustand';
import { uiAudio } from '@/lib/uiAudio';

export interface ToastItem {
  id: number;
  title: string;
  body?: string;
  tone: 'info' | 'success' | 'warn';
}

interface ToastState {
  items: ToastItem[];
  push: (title: string, body?: string, tone?: ToastItem['tone']) => void;
  dismiss: (id: number) => void;
}

let counter = 0;

export const useToast = create<ToastState>()((set, get) => ({
  items: [],
  push: (title, body, tone = 'info') => {
    if (tone === 'success') uiAudio.playConfirm();
    const id = ++counter;
    set({ items: [...get().items, { id, title, body, tone }].slice(-3) });
    window.setTimeout(() => get().dismiss(id), 4200);
  },
  dismiss: (id) => set({ items: get().items.filter((item) => item.id !== id) }),
}));
