import { create } from "zustand";

export type Page =
  | "home"
  | "login"
  | "register"
  | "profile"
  | "announcements"
  | "announcement-detail"
  | "dashboard"
  | "my-requests"
  | "new-request"
  | "request-detail"
  | "admin-dashboard"
  | "admin-requests"
  | "admin-users"
  | "admin-announcements"
  | "admin-service-types"
  | "admin-profile";

interface AppStore {
  currentPage: Page;
  pageParams: Record<string, string>;
  sidebarOpen: boolean;
  navigate: (page: Page, params?: Record<string, string>) => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  currentPage: "home",
  pageParams: {},
  sidebarOpen: false,
  navigate: (page, params = {}) => {
    set({ currentPage: page, pageParams: params, sidebarOpen: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  },
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
