import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import type { AuthUser } from '@/types';

const baseURL = import.meta.env.VITE_API_URL ?? '/api';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  status: 'idle' | 'authenticating' | 'authenticated' | 'unauthenticated';
  login: (email: string, password: string) => Promise<void>;
  refresh: () => Promise<string | null>;
  logout: () => Promise<void>;
  clear: () => void;
  hasPermission: (perm: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      status: 'idle',

      async login(email, password) {
        set({ status: 'authenticating' });
        try {
          const { data } = await axios.post(
            `${baseURL}/auth/login`,
            { email, password },
            { withCredentials: true },
          );
          set({
            user: data.data.user,
            accessToken: data.data.accessToken,
            status: 'authenticated',
          });
        } catch (err) {
          set({ status: 'unauthenticated' });
          throw err;
        }
      },

      async refresh() {
        try {
          const { data } = await axios.post(
            `${baseURL}/auth/refresh`,
            {},
            { withCredentials: true },
          );
          set({
            user: data.data.user,
            accessToken: data.data.accessToken,
            status: 'authenticated',
          });
          return data.data.accessToken as string;
        } catch {
          set({ user: null, accessToken: null, status: 'unauthenticated' });
          return null;
        }
      },

      async logout() {
        try {
          await axios.post(`${baseURL}/auth/logout`, {}, { withCredentials: true });
        } catch {
          /* ignore */
        }
        get().clear();
      },

      clear() {
        set({ user: null, accessToken: null, status: 'unauthenticated' });
      },

      hasPermission(perm) {
        const perms = get().user?.permissions ?? [];
        return perms.includes('*') || perms.includes(perm);
      },
    }),
    {
      name: 'ebims-auth',
      partialize: (s) => ({ user: s.user, accessToken: s.accessToken }),
    },
  ),
);
