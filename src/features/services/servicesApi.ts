/**
 * Abstraction layer for service-related operations.
 * Currently backed by mockStore.
 * Future implementation should replace internals with API calls (apiClient).
 * Screens must not import mockStore directly.
 */

// When true → use real API calls (apiClient). When false → use mockStore.
const USE_REAL_BACKEND = false;

import { ServiceRequestDraft, ServiceRequest } from "./types";
import {
  CreateRequestPayload,
  RequestResponse,
  GetUserRequestsResponse,
} from "./contracts";
import { addRequest, getRequests, getRequestById } from "./mockStore";
import { apiClient } from "@/src/api/client";

// Allows future normalization without touching screens.
const mapRequestResponseToServiceRequest = (
  data: RequestResponse
): ServiceRequest => {
  return {
    ...data,
  };
};

export const servicesApi = {
  async createRequest(draft: ServiceRequestDraft): Promise<ServiceRequest> {
    if (USE_REAL_BACKEND) {
      const response = await apiClient.post<RequestResponse>(
        "/requests",
        draft as CreateRequestPayload
      );
      return mapRequestResponseToServiceRequest(response.data);
    }

    const newRequest: ServiceRequest = {
      id: Date.now().toString(),
      userId: "mock-user-id",
      status: "pending",
      payoutStatus: "locked",
      quotedPrice: undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...draft,
    };

    addRequest(newRequest);
    return newRequest;
  },

  async getUserRequests(): Promise<ServiceRequest[]> {
    if (USE_REAL_BACKEND) {
      const response = await apiClient.get<GetUserRequestsResponse>(
        "/requests/user"
      );
      return response.data.map(mapRequestResponseToServiceRequest);
    }

    return getRequests();
  },

  async getRequestById(id: string): Promise<ServiceRequest | undefined> {
    if (USE_REAL_BACKEND) {
      const response = await apiClient.get<RequestResponse>(
        `/requests/${id}`
      );
      return mapRequestResponseToServiceRequest(response.data);
    }

    return getRequestById(id);
  },

  async acceptRequest(id: string): Promise<ServiceRequest | undefined> {
    if (USE_REAL_BACKEND) {
      const response = await apiClient.post<RequestResponse>(
        `/requests/${id}/accept`
      );
      return mapRequestResponseToServiceRequest(response.data);
    }

    const existing = getRequestById(id);
    if (!existing) return undefined;

    const updated: ServiceRequest = {
      ...existing,
      status: "accepted",
      updatedAt: new Date().toISOString(),
    };
    addRequest(updated);
    return updated;
  },

  async startRequest(id: string): Promise<ServiceRequest | undefined> {
    if (USE_REAL_BACKEND) {
      const response = await apiClient.post<RequestResponse>(
        `/requests/${id}/start`
      );
      return mapRequestResponseToServiceRequest(response.data);
    }

    const existing = getRequestById(id);
    if (!existing) return undefined;

    const updated: ServiceRequest = {
      ...existing,
      status: "in_progress",
      updatedAt: new Date().toISOString(),
    };
    addRequest(updated);
    return updated;
  },

  async completeRequest(id: string): Promise<ServiceRequest | undefined> {
    if (USE_REAL_BACKEND) {
      const response = await apiClient.post<RequestResponse>(
        `/requests/${id}/complete`
      );
      return mapRequestResponseToServiceRequest(response.data);
    }

    const existing = getRequestById(id);
    if (!existing) return undefined;

    const updated: ServiceRequest = {
      ...existing,
      status: "completed",
      updatedAt: new Date().toISOString(),
    };
    addRequest(updated);
    return updated;
  },

  async confirmRequest(id: string): Promise<ServiceRequest | undefined> {
    if (USE_REAL_BACKEND) {
      const response = await apiClient.post<RequestResponse>(
        `/requests/${id}/confirm`
      );
      return mapRequestResponseToServiceRequest(response.data);
    }

    const existing = getRequestById(id);
    if (!existing) return undefined;

    const updated: ServiceRequest = {
      ...existing,
      status: "validated",
      payoutStatus: "released",
      updatedAt: new Date().toISOString(),
    };
    addRequest(updated);
    return updated;
  },

  async disputeRequest(id: string): Promise<ServiceRequest | undefined> {
    if (USE_REAL_BACKEND) {
      const response = await apiClient.post<RequestResponse>(
        `/requests/${id}/dispute`
      );
      return mapRequestResponseToServiceRequest(response.data);
    }

    const existing = getRequestById(id);
    if (!existing) return undefined;

    const updated: ServiceRequest = {
      ...existing,
      status: "disputed",
      payoutStatus: "refunded",
      updatedAt: new Date().toISOString(),
    };
    addRequest(updated);
    return updated;
  },
};
