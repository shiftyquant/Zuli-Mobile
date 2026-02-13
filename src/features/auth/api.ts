import { apiClient } from "@/src/api/client";
import type { LoginResponse } from "./types";

export interface RefreshResponse {
  accessToken: string;
}

export async function refreshRequest(refreshToken: string): Promise<RefreshResponse> {
  const { data } = await apiClient.post<RefreshResponse>("/auth/refresh", {
    refreshToken,
  });
  return data;
}

export type MeResponse = {
  id: string;
  email: string;
  role: string;
};

export async function meRequest(): Promise<MeResponse> {
  try {
    const { data } = await apiClient.get<MeResponse>("/auth/me");
    return data;
  } catch (error) {
    if (__DEV__) {
      console.warn("[auth] DEV FALLBACK: /auth/me not available");
      return {
        id: "dev-id",
        email: "dev@email.com",
        role: "user",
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
        },
      };
    }
    throw error;
  }
}
