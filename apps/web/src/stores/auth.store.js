import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user:      null,
  features:  [],
  isLoading: true,
  setUser:     (user, features) => set({ user, features, isLoading: false }),
  clearUser:   ()               => set({ user: null, features: [], isLoading: false }),
  setLoading:  (isLoading)      => set({ isLoading }),
}))
