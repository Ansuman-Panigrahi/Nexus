import { create } from "zustand";
import type { NavRouteId } from "@/navigation/routes";

interface AppState {
  activeRoute: NavRouteId;
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  setActiveRoute: (route: NavRouteId) => void;
  toggleSidebar: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeRoute: "dashboard",
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  setActiveRoute: (activeRoute) => set({ activeRoute }),
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
}));
