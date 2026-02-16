import { create } from "zustand";
import * as storage from "@/src/core/auth/storage";
import type { AuthUser } from "@/src/features/auth/types";
import type { ProviderProfileStatus } from "@/src/features/auth/contracts";

export type User = AuthUser & { onboardingCompleted?: boolean };

interface AuthPayload {
  user: User;
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoading: boolean;
  setAuth: (payload: AuthPayload) => Promise<void>;
  setUser: (user: User) => void;
  updateAccessToken: (accessToken: string) => void;
  /** Marks user as authenticated after onboarding so they can be redirected to home. No persistence. */
  completeUserOnboarding: () => void;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isHydrated: false,
  isLoading: false,

  setUser: (user) => set({ user }),

  updateAccessToken: (accessToken) => set({ accessToken }),

  completeUserOnboarding: () =>
    set({
      user: {
        id: "onboarding",
        email: "",
        role: "user",
        providerProfileStatus: "none" as ProviderProfileStatus,
        onboardingCompleted: true,
      },
      accessToken: null,
      refreshToken: null,
      isAuthenticated: true,
    }),

  setAuth: async (payload) => {
    await storage.saveTokens(payload.accessToken, payload.refreshToken);
    set({
      user: payload.user,
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      isAuthenticated: true,
    });
  },

  logout: async () => {
    await storage.clearTokens();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
  },

  hydrate: async () => {
    // Guard against multiple calls
    if (useAuthStore.getState().isHydrated) return;

    const tokens = await storage.getTokens();
    if (tokens) {
      // Restore tokens so the request interceptor can attach them
      set({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isAuthenticated: true,
      });

      try {
        // Lazy import to avoid circular dependency (api → client → store)
        const { meRequest } = await import("@/src/features/auth/api");
        const user = await meRequest();
        set({ user, isHydrated: true });
      } catch {
        // Session invalid — clear everything
        await storage.clearTokens();
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isHydrated: true,
        });
      }
    } else {
      set({
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isHydrated: true,
      });
    }
  },

  setLoading: (loading) => set({ isLoading: loading }),
}));
