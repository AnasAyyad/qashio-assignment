'use client';

import { create } from 'zustand';
import type { AuthState } from '@/app/types/auth';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  authChecked: false,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
  setAuthChecked: (value) => set({ authChecked: value }),
}));
