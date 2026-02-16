import { apiClient } from "@/src/api/client";
import type { AuthUserResponse } from "./contracts";
import type { LoginResponse } from "./types";

/** Internal (camelCase) type for callers. */
export interface RefreshResponse {
  accessToken: string;
}

/** Backend returns snake_case; we map to camelCase for internal use. */
export async function refreshRequest(refreshToken: string): Promise<RefreshResponse> {
  const { data } = await apiClient.post<{ access_token: string }>("/auth/refresh", {
    refresh_token: refreshToken,
  });
  return { accessToken: data.access_token };
}

export async function meRequest(): Promise<AuthUserResponse> {
  try {
    const { data } = await apiClient.get<AuthUserResponse>("/auth/me");
    return data;
  } catch (error) {
    if (__DEV__) {
      console.warn("[auth] DEV FALLBACK: /auth/me not available");
      return {
        id: "dev-id",
        email: "dev@email.com",
        role: "user",
        providerProfileStatus: "none",
      };
    }
    throw error;
  }
}

export async function loginRequest(
  email: string,
  password: string
): Promise<LoginResponse> {
  try {
    const { data } = await apiClient.post<LoginResponse>("/auth/login", {
      email,
      password,
    });
    return data;
  } catch (error) {
    if (__DEV__) {
      console.warn("[auth] Using development login fallback");
      return {
        accessToken: "dev-access-token",
        refreshToken: "dev-refresh-token",
        user: {
          id: "dev-user-id",
          email,
          role: "user",
          providerProfileStatus: "none",
        },
      };
    }
    throw error;
  }
}
