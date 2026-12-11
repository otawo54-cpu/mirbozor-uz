import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserPublic } from '@mirbozor/shared';
import { ApiError, apiAvailable, apiRequest, getToken, setToken } from '@/lib/api';

interface AuthResponse {
  token: string;
  user: UserPublic;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: 'buyer' | 'seller';
}

interface AuthState {
  user: UserPublic | null;
  loading: boolean;
  restored: boolean;
  restoreUnavailable: boolean;
  guest: boolean;
  continueAsGuest: () => void;
  error: string | null;
  login: (email: string, password: string, remember?: boolean, adminEntry?: boolean) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
  restore: () => Promise<void>;
}

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Server bilan aloqa uzildi";

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: false,
      restored: false,
      restoreUnavailable: false,
      guest: false,
      continueAsGuest: () => set({ guest: true }),
      error: null,

      login: async (email, password, remember = true, adminEntry = false) => {
        set({ loading: true, error: null });
        try {
          const data = await apiRequest<AuthResponse>('/api/auth/login', {
            method: 'POST',
            body: { email, password },
            auth: false,
          });
          if (adminEntry && data.user.role !== 'admin') {
            throw new Error('Admin hisobi bilan kiring.');
          }
          setToken(data.token, remember);
          set({ user: data.user, guest: false, loading: false, restoreUnavailable: false });
        } catch (error) {
          set({ loading: false, error: errorMessage(error) });
          throw error;
        }
      },

      register: async (input) => {
        set({ loading: true, error: null });
        try {
          const data = await apiRequest<AuthResponse>('/api/auth/register', {
            method: 'POST',
            body: input,
            auth: false,
          });
          setToken(data.token);
          set({ user: data.user, guest: false, loading: false, restoreUnavailable: false });
        } catch (error) {
          set({ loading: false, error: errorMessage(error) });
          throw error;
        }
      },

      logout: () => {
        setToken(null);
        set({ user: null, guest: false, error: null, restoreUnavailable: false });
      },

      /** Sahifa yangilanganda saqlangan token haqiqiy ekanini tekshiradi. */
      restore: async () => {
        const token = getToken();
        if (!apiAvailable || !token) {
          set({ user: null, restored: true, restoreUnavailable: false });
          return;
        }
        try {
          const data = await apiRequest<{ user: UserPublic }>('/api/auth/me', { timeoutMs: 4000 });
          if (getToken() === token) set({ user: data.user, restoreUnavailable: false });
        } catch (error) {
          if (getToken() !== token) return;
          const invalid = error instanceof ApiError && [401, 403, 404].includes(error.status);
          if (invalid) setToken(null);
          set({ user: null, restoreUnavailable: !invalid });
        } finally {
          set({ restored: true });
        }
      },
    }),
    {
      name: 'mirbozor.auth',
      version: 1,
      partialize: (state) => ({ guest: state.guest }),
    },
  ),
);
