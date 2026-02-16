/**
 * Backend contract for auth /auth/me and related responses.
 * Extend as needed; do not remove existing fields.
 */

export type UserRole = "user" | "provider";

export type ProviderProfileStatus =
  | "none"
  | "incomplete"
  | "pending_validation"
  | "active"
  | "rejected";

export type AuthUserResponse = {
  id: string;
  email: string;
  role: UserRole;
  providerProfileStatus: ProviderProfileStatus;
};
