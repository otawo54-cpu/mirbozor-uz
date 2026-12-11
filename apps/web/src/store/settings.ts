import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Quality } from '@mirbozor/game-core';
import { defaultUiAudio, type UiSound } from '@/lib/uiAudio';

export interface SettingsState {
  quality: Quality;
  sensitivity: number;
  inversion: boolean;
  volume: number;
  uiAudio: typeof defaultUiAudio;
  showFps: boolean;
  showControls: boolean;
  setQuality: (quality: Quality) => void;
  setSensitivity: (value: number) => void;
  setVolume: (value: number) => void;
  setUiVolume: (value: number) => void;
  setUiSound: (sound: UiSound, value: number) => void;
  setUiMuted: (value: boolean) => void;
  resetAudio: () => void;
  toggle: (key: 'inversion' | 'showFps' | 'showControls') => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      quality: 'medium',
      sensitivity: 1,
      inversion: false,
      volume: 0.7,
      uiAudio: defaultUiAudio,
      showFps: true,
      showControls: true,

      setQuality: (quality) => set({ quality }),
      setSensitivity: (sensitivity) => set({ sensitivity }),
      setVolume: (volume) => set({ volume }),
      setUiVolume: (volume) => set((state) => ({ uiAudio: { ...state.uiAudio, volume } })),
      setUiSound: (sound, volume) => set((state) => ({
        uiAudio: { ...state.uiAudio, levels: { ...state.uiAudio.levels, [sound]: volume } },
      })),
      setUiMuted: (muted) => set((state) => ({ uiAudio: { ...state.uiAudio, muted } })),
      resetAudio: () => set({ volume: 0.7, uiAudio: defaultUiAudio }),
      toggle: (key) => set((state) => ({ [key]: !state[key] }) as Partial<SettingsState>),
    }),
    { name: 'mirbozor.settings', version: 1 },
  ),
);
