import type { AuthUserResponse } from "./contracts";

export type AuthUser = AuthUserResponse;

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUserResponse;
}
