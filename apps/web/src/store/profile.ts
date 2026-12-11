import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { addXp } from '@mirbozor/game-core';

export interface ProfileState {
  name: string;
  avatar: number;
  level: number;
  xp: number;
  coins: number;
  /** haqiqiy so'm balansi — virtual coinlardan qat'iy ajratilgan */
  sumBalance: number;
  visitedDistricts: string[];
  purchases: number;
  interactions: number;
  claimedTasks: string[];
  pendingLevelUp: number;

  setName: (name: string) => void;
  setAvatar: (index: number) => void;
  grantXp: (amount: number) => void;
  grantCoins: (amount: number) => void;
  visitDistrict: (id: string) => boolean;
  registerPurchase: () => void;
  registerInteraction: () => void;
  claimTask: (id: string, rewardXp: number, rewardCoins: number) => void;
  consumeLevelUp: () => number;
}

export const useProfile = create<ProfileState>()(
  persist(
    (set, get) => ({
      name: 'Mehmon',
      avatar: 0,
      level: 1,
      xp: 0,
      coins: 250,
      sumBalance: 0,
      visitedDistricts: [],
      purchases: 0,
      interactions: 0,
      claimedTasks: [],
      pendingLevelUp: 0,

      setName: (name) => set({ name: name.trim().slice(0, 24) || 'Mehmon' }),
      setAvatar: (avatar) => set({ avatar }),

      grantXp: (amount) => {
        const current = get();
        const next = addXp({ xp: current.xp, level: current.level }, amount);
        set({
          xp: next.xp,
          level: next.level,
          pendingLevelUp: current.pendingLevelUp + (next.leveledUp ? next.level : 0),
        });
      },

      grantCoins: (amount) => set({ coins: Math.max(0, get().coins + Math.round(amount)) }),

      visitDistrict: (id) => {
        const { visitedDistricts } = get();
        if (visitedDistricts.includes(id)) return false;
        set({ visitedDistricts: [...visitedDistricts, id] });
        return true;
      },

      registerPurchase: () => set({ purchases: get().purchases + 1 }),
      registerInteraction: () => set({ interactions: get().interactions + 1 }),

      claimTask: (id, rewardXp, rewardCoins) => {
        const { claimedTasks, grantXp, grantCoins } = get();
        if (claimedTasks.includes(id)) return;
        set({ claimedTasks: [...claimedTasks, id] });
        grantXp(rewardXp);
        grantCoins(rewardCoins);
      },

      consumeLevelUp: () => {
        const value = get().pendingLevelUp;
        if (value > 0) set({ pendingLevelUp: 0 });
        return value;
      },
    }),
    { name: 'mirbozor.profile', version: 1 },
  ),
);
