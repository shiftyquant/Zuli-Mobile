import { create } from "zustand";

/**
 * UI state for provider app (tabs, badges).
 * Chats tab badge (unread count) is derived from chatStore in ProviderTabsLayout.
 */
export interface ProviderUiState {
  /** @deprecated Chats badge is derived from chatStore in layout. Kept for setBadges API. */
  unreadChatsCount: number;
  pendingServicesCount: number;
  setUnreadChatsCount: (count: number) => void;
  setPendingServicesCount: (count: number) => void;
  /** Reset badge counts (e.g. after fetching dashboard). */
  setBadges: (payload: {
    unreadChatsCount?: number;
    pendingServicesCount?: number;
  }) => void;
}

export const useProviderUiStore = create<ProviderUiState>((set) => ({
  unreadChatsCount: 0,
  pendingServicesCount: 0,

  setUnreadChatsCount: (unreadChatsCount) => set({ unreadChatsCount }),
  setPendingServicesCount: (pendingServicesCount) =>
    set({ pendingServicesCount }),

  setBadges: (payload) =>
    set((state) => ({
      unreadChatsCount:
        payload.unreadChatsCount ?? state.unreadChatsCount,
      pendingServicesCount:
        payload.pendingServicesCount ?? state.pendingServicesCount,
    })),
}));
