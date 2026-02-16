import { RequestResponse } from "./contracts";

/**
 * Draft DTO used in the UI before submitting a service request to the backend.
 * Holds user input and optional local image URIs; not persisted until sent.
 */
export type ServiceRequestDraft = {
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

/**
 * ServiceRequest represents the domain entity used in the UI.
 * It mirrors the backend contract intentionally.
 * If backend changes, update contracts.ts first.
 */
export type ServiceRequest = RequestResponse;
