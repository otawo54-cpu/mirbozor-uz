import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  BUILD_ITEM_BY_ID,
  BUILD_ITEMS,
  placementRejection,
  type BuildItemId,
  type PlacedObject,
} from '@mirbozor/game-core';
import { useProfile } from './profile';
import { useToast } from './toast';
import { playerRuntime } from '@/game/runtime';

interface BuildState {
  placed: PlacedObject[];
  mode: boolean;
  selected: BuildItemId;
  rotation: number;
  toggleMode: () => void;
  setMode: (value: boolean) => void;
  select: (id: BuildItemId) => void;
  rotate: () => void;
  /** joriy tanlangan buyumni koordinataga qo'yadi */
  place: (x: number, z: number) => boolean;
  /** eng yaqin qurilgan buyumni olib tashlaydi (50% qaytariladi) */
  removeNear: (x: number, z: number) => boolean;
}

let counter = 0;

export const useBuild = create<BuildState>()(
  persist(
    (set, get) => ({
      placed: [],
      mode: false,
      selected: BUILD_ITEMS[0].id,
      rotation: 0,

      toggleMode: () => {
        const { mode } = get();
        set({ mode: !mode });
        useToast
          .getState()
          .push(
            mode ? 'Qurilish yopildi' : 'Qurilish rejimi',
            mode ? "Oddiy harakatga qaytdingiz" : "1–5 buyum · R burish · F qurish · X olib tashlash",
            'info',
          );
      },
      setMode: (mode) => set({ mode }),
      select: (selected) => set({ selected }),
      rotate: () => set({ rotation: (get().rotation + Math.PI / 4) % (Math.PI * 2) }),

      place: (x, z) => {
        const state = get();
        const item = BUILD_ITEM_BY_ID[state.selected];
        if (!item) return false;

        const reason = placementRejection(state.selected, x, z, state.rotation, state.placed, {
          x: playerRuntime.x,
          z: playerRuntime.z,
          radius: 0.9,
        });
        if (reason) {
          useToast.getState().push('Qurib bo\'lmadi', reason, 'warn');
          return false;
        }

        const profile = useProfile.getState();
        if (profile.coins < item.cost) {
          useToast
            .getState()
            .push('Coin yetarli emas', `${item.name} uchun ${item.cost} coin kerak`, 'warn');
          return false;
        }

        counter += 1;
        const placed: PlacedObject = {
          id: `b${Date.now().toString(36)}${counter.toString(36)}`,
          itemId: item.id,
          x,
          z,
          rotY: state.rotation,
        };
        set({ placed: [...state.placed, placed] });
        profile.grantCoins(-item.cost);
        profile.grantXp(5);
        useToast.getState().push('Qurildi', `${item.name} · -${item.cost} coin · +5 XP`, 'success');
        return true;
      },

      removeNear: (x, z) => {
        const state = get();
        let best: PlacedObject | null = null;
        let bestDist = 6;
        for (const placed of state.placed) {
          const dist = Math.hypot(placed.x - x, placed.z - z);
          if (dist < bestDist) {
            bestDist = dist;
            best = placed;
          }
        }
        if (!best) {
          useToast.getState().push('Olib tashlash', "Yaqin atrofda qurilgan buyum yo'q", 'info');
          return false;
        }
        const item = BUILD_ITEM_BY_ID[best.itemId];
        set({ placed: state.placed.filter((entry) => entry.id !== best?.id) });
        if (item) {
          const refund = Math.round(item.cost * 0.5);
          useProfile.getState().grantCoins(refund);
          useToast.getState().push('Olib tashlandi', `${item.name} · +${refund} coin qaytdi`, 'info');
        }
        return true;
      },
    }),
    {
      name: 'mirbozor.build',
      version: 1,
      partialize: (state) => ({ placed: state.placed }),
    },
  ),
);
