import { create } from 'zustand'

export const useUIStore = create((set) => ({
  // Sidebar
  isSidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),

  // Global modals
  activeModal: null,
  openModal:  (name) => set({ activeModal: name }),
  closeModal: ()     => set({ activeModal: null }),
}))
