import { create } from 'zustand';

interface SceneState {
  /** o'yinchi yaqin turgan rasta */
  activeStallId: string | null;
  /** ochiq do'kon paneli */
  openStallId: string | null;
  paused: boolean;
  pointerLocked: boolean;
  fps: number;
  district: string;
  setActiveStall: (id: string | null) => void;
  openStall: (id: string) => void;
  closeStall: () => void;
  setPaused: (value: boolean) => void;
  setPointerLocked: (value: boolean) => void;
  setFps: (value: number) => void;
  setDistrict: (name: string) => void;
  reset: () => void;
}

export const useScene = create<SceneState>()((set) => ({
  activeStallId: null,
  openStallId: null,
  paused: false,
  pointerLocked: false,
  fps: 0,
  district: 'Shahar darvozasi',
  setActiveStall: (activeStallId) => set({ activeStallId }),
  openStall: (openStallId) => set({ openStallId }),
  closeStall: () => set({ openStallId: null }),
  setPaused: (paused) => set({ paused }),
  setPointerLocked: (pointerLocked) => set({ pointerLocked }),
  setFps: (fps) => set({ fps }),
  setDistrict: (district) => set({ district }),
  reset: () => set({ activeStallId: null, openStallId: null, paused: false, fps: 0 }),
}));
