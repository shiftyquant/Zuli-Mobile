/**
 * Backend contract for the Requests API.
 * These types represent the exact request/response shapes expected from the backend.
 * The frontend ServiceRequest type (in types.ts) must stay aligned with RequestResponse.
 * Any backend change must update this file first to avoid drift.
 */

export type CreateRequestPayload = {
  providerId: string;
  description: string;
  imageUris?: string[];
  isUrgent: boolean;
  location: {
    city: string;
    address: string;
    lat?: number;
    lng?: number;
  };
  scheduledAt?: string;
};

export type RequestResponse = {
  id: string;
  userId: string;
  providerId: string;
  status:
    | "pending"
    | "negotiating"
    | "accepted"
    | "in_progress"
    | "completed"
    | "validated"
    | "disputed"
    | "cancelled";
  payoutStatus?: "locked" | "released" | "refunded";
  description: string;
  quotedPrice?: number;
  isUrgent: boolean;
  location: {
    city: string;
    address: string;
    lat?: number;
    lng?: number;
  };
  scheduledAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type GetUserRequestsResponse = RequestResponse[];
