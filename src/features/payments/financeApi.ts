import { ServiceRequest } from "@/src/features/services/types";
import { servicesApi } from "@/src/features/services/servicesApi";

export type WalletSummary = {
  locked: number;
  released: number;
  refunded: number;
};

export type WalletTransaction = ServiceRequest;

async function getUserWalletSummary(): Promise<WalletSummary> {
  const requests = await servicesApi.getUserRequests();

  const locked = requests
    .filter((r) => r.payoutStatus === "locked")
    .reduce((sum, r) => sum + (r.quotedPrice ?? 0), 0);

  const released = requests
    .filter((r) => r.payoutStatus === "released")
    .reduce((sum, r) => sum + (r.quotedPrice ?? 0), 0);

  const refunded = requests
    .filter((r) => r.payoutStatus === "refunded")
    .reduce((sum, r) => sum + (r.quotedPrice ?? 0), 0);

  return { locked, released, refunded };
}

async function getUserTransactions(): Promise<WalletTransaction[]> {
  return servicesApi.getUserRequests();
}

export const financeApi = {
  getUserWalletSummary,
  getUserTransactions,
};
