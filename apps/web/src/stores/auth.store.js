import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  employeeName: null,
  features: [],
  isLoading: true,
  /** @param {import('firebase/auth').User} user @param {string[]} features @param {string|null} employeeName */
  setUser: (user, features, employeeName) =>
    set({
      user,
      features,
      employeeName: employeeName ?? user?.displayName ?? null,
      isLoading: false,
    }),
  clearUser: () =>
    set({ user: null, features: [], employeeName: null, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
}));
