import { create } from "zustand";
import type { Chat } from "./chatStore";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type RequestStatus =
  | "scheduled"
  | "in_progress"
  | "in_review"
  | "completed"
  | "cancelled"
  | "disputed";

export type Request = {
  id: string;
  chatId: string;
  providerId: string;
  clientId: string;
  amount: number;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
};

// ---------------------------------------------------------------------------
// API placeholders (future backend integration)
// ---------------------------------------------------------------------------

async function fetchRequests(): Promise<Request[]> {
  // TODO: GET /requests
  return [];
}

async function createRequestApi(_request: Omit<Request, "createdAt" | "updatedAt">): Promise<Request | null> {
  // TODO: POST /requests
  return null;
}

async function updateRequestApi(_requestId: string, _payload: { status: RequestStatus }): Promise<Request | null> {
  // TODO: PATCH /requests/:id
  return null;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

function createRequestId(chatId: string): string {
  return `req-${chatId}`;
}

/** Derive provider and client from chat participants by role. */
function participantsToIds(chat: Chat): { clientId: string; providerId: string } {
  const provider = chat.participants.find((p) => p.role === "provider");
  const client = chat.participants.find((p) => p.role === "user");
  return {
    providerId: provider?.id ?? "",
    clientId: client?.id ?? "",
  };
}

interface RequestsState {
  requests: Record<string, Request>;
  createRequestFromChat: (chat: Chat, amount: number) => void;
  updateRequestStatusByChat: (chatId: string, status: RequestStatus) => void;
  getRequestsForUser: (userId: string) => Request[];
}

export const useRequestsStore = create<RequestsState>((set, get) => ({
  requests: {},

  createRequestFromChat: (chat, amount) => {
    const id = createRequestId(chat.id);
    const { clientId, providerId } = participantsToIds(chat);
    const now = new Date().toISOString();
    const request: Request = {
      id,
      chatId: chat.id,
      providerId,
      clientId,
      amount,
      status: "scheduled",
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      requests: {
        ...state.requests,
        [id]: request,
      },
    }));
  },

  updateRequestStatusByChat: (chatId, status) => {
    const { requests } = get();
    const existing = Object.values(requests).find((r) => r.chatId === chatId);
    if (!existing) return;
    const updatedAt = new Date().toISOString();
    set((state) => ({
      requests: {
        ...state.requests,
        [existing.id]: {
          ...existing,
          status,
          updatedAt,
        },
      },
    }));
  },

  getRequestsForUser: (userId) => {
    return Object.values(get().requests).filter(
      (r) => r.providerId === userId || r.clientId === userId
    );
  },
}));
