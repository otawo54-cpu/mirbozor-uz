import { create } from 'zustand';
import type { Product, Shop } from '@mirbozor/shared';
import { DEMO_PRODUCTS, DEMO_SHOPS } from '@/data/demoCatalog';

export type CatalogSource = 'demo' | 'api';

interface CatalogState {
  shops: Shop[];
  products: Product[];
  source: CatalogSource;
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  productById: (id: string) => Product | undefined;
  shopById: (id: string) => Shop | undefined;
  productsByShop: (shopId: string) => Product[];
}

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export const useCatalog = create<CatalogState>()((set, get) => ({
  shops: DEMO_SHOPS,
  products: DEMO_PRODUCTS,
  source: 'demo',
  loading: false,
  error: null,

  load: async () => {
    if (!API_URL) return;
    set({ loading: true, error: null });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch(`${API_URL}/api/catalog`, { signal: controller.signal });
      if (!response.ok) throw new Error(`API javobi: ${response.status}`);
      const data = (await response.json()) as { shops?: Shop[]; products?: Product[] };
      if (!Array.isArray(data.shops) || !Array.isArray(data.products)) {
        throw new Error("API noto'g'ri format qaytardi");
      }
      set({ shops: data.shops, products: data.products, source: 'api', loading: false });
    } catch (error) {
      set({
        loading: false,
        source: 'demo',
        error: error instanceof Error ? error.message : "API ga ulanib bo'lmadi",
      });
    } finally {
      clearTimeout(timeout);
    }
  },

  productById: (id) => get().products.find((product) => product.id === id),
  shopById: (id) => get().shops.find((shop) => shop.id === id),
  productsByShop: (shopId) => get().products.filter((product) => product.shopId === shopId),
}));
