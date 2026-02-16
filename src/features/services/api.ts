import { ServiceRequestDraft, ServiceRequest } from "./types";
import { addRequest } from "./mockStore";

const simulateDelay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Temporary mock implementation.
 * When the backend is connected, replace the body with:
 *   return apiClient.post("/requests", draft)
 * Keep this function signature unchanged.
 */
export const createRequest = async (
  draft: ServiceRequestDraft
): Promise<ServiceRequest> => {
  await simulateDelay(800);

  const newRequest: ServiceRequest = {
    id: Date.now().toString(),
    userId: "mock-user-id",
    status: "pending",
    quotedPrice: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...draft,
  };
  addRequest(newRequest);
  return newRequest;
};
