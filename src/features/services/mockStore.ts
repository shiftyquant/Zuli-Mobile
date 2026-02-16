import { ServiceRequest } from "./types";

let requests: ServiceRequest[] = [
  {
    id: "1",
    userId: "mock-user-id",
    providerId: "provider-1",
    status: "pending",
    description: "Reparación de fotocopiadora",
    isUrgent: false,
    location: { city: "Bucaramanga", address: "Calle 63 # 14-22" },
    scheduledAt: undefined,
    quotedPrice: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    userId: "mock-user-id",
    providerId: "provider-2",
    status: "in_progress",
    description: "Instalación eléctrica",
    isUrgent: true,
    location: { city: "Bucaramanga", address: "Carrera 21 # 45-10" },
    scheduledAt: undefined,
    quotedPrice: 120000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const getRequests = (): ServiceRequest[] => {
  return requests;
};

export const getRequestById = (id: string): ServiceRequest | undefined => {
  return requests.find((r) => r.id === id);
};

export const addRequest = (request: ServiceRequest) => {
  requests = [request, ...requests.filter((r) => r.id !== request.id)];
};
