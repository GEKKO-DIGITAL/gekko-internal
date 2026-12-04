import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  features: [],
  isSuperuser: false,
  isLoading: true,
  setUser: (user, features, isSuperuser = false) =>
    set({
      user,
      features,
      isSuperuser: Boolean(isSuperuser),
      isLoading: false,
    }),
  clearUser: () =>
    set({ user: null, features: [], isSuperuser: false, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
}));
