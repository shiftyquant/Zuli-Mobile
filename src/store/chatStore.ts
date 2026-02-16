import { create } from "zustand";
import { useRequestsStore } from "./requestsStore";

export type ContractState =
  | "negotiating"
  | "accepted"
  | "in_progress"
  | "validation"
  | "completed"
  | "disputed"
  | "cancelled";

export type MessageType = "text" | "proposal" | "system";

export type ChatMessage = {
  id: string;
  type: MessageType;
  senderId: string;
  content?: string;
  proposalAmount?: number;
  createdAt: string;
  status: "sent" | "delivered" | "read";
};

export type ChatParticipant = {
  id: string;
  role: "provider" | "user";
};

export type Chat = {
  id: string;
  participants: ChatParticipant[];
  contractState: ContractState;
  messages: ChatMessage[];
};

function createMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export type ChatUserRole = "provider" | "user";

interface ChatState {
  chats: Record<string, Chat>;
  activeChatId: string | null;
  currentUserId: string;
  currentUserRole: ChatUserRole;
  setActiveChat: (chatId: string | null) => void;
  setCurrentUser: (userId: string, role: ChatUserRole) => void;
  addMessage: (chatId: string, message: ChatMessage) => void;
  updateContractState: (chatId: string, state: ContractState) => void;
  acceptProposal: (chatId: string, proposalMessageId: string) => void;
  startService: (chatId: string) => void;
  finishService: (chatId: string) => void;
  confirmService: (chatId: string) => void;
  getChatsForCurrentUser: () => Chat[];
  mergeChats: (chats: Chat[]) => void;
}

const MOCK_CHAT_ID = "chat-1";

const mockChat: Chat = {
  id: MOCK_CHAT_ID,
  participants: [
    { id: "user-1", role: "user" },
    { id: "provider-1", role: "provider" },
  ],
  contractState: "negotiating",
  messages: [
    {
      id: "m1",
      type: "text",
      senderId: "user-1",
      content: "Hola, necesito reparar mi computador.",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      status: "read",
    },
    {
      id: "m2",
      type: "text",
      senderId: "provider-1",
      content: "Hola, puedo ayudarte. ¿Qué síntoma tiene?",
      createdAt: new Date(Date.now() - 3500000).toISOString(),
      status: "read",
    },
    {
      id: "m3",
      type: "text",
      senderId: "user-1",
      content: "No enciende, hace un pitido al prender.",
      createdAt: new Date(Date.now() - 3400000).toISOString(),
      status: "delivered",
    },
    {
      id: "m4",
      type: "proposal",
      senderId: "provider-1",
      proposalAmount: 65000,
      createdAt: new Date(Date.now() - 3300000).toISOString(),
      status: "read",
    },
    {
      id: "sys-1",
      type: "system",
      senderId: "system",
      content: "Se acordaron $450,000",
      createdAt: new Date(Date.now() - 3200000).toISOString(),
      status: "read",
    },
  ],
};

export const useChatStore = create<ChatState>((set, get) => ({
  chats: { [MOCK_CHAT_ID]: mockChat },
  activeChatId: null,
  currentUserId: "provider-1",
  currentUserRole: "provider",

  setActiveChat: (activeChatId) => set({ activeChatId }),

  setCurrentUser: (currentUserId, currentUserRole) =>
    set({ currentUserId, currentUserRole }),

  addMessage: (chatId, message) =>
    set((state) => {
      const chat = state.chats[chatId];
      if (!chat) return state;
      return {
        chats: {
          ...state.chats,
          [chatId]: {
            ...chat,
            messages: [...chat.messages, message],
          },
        },
      };
    }),

  updateContractState: (chatId, contractState) =>
    set((state) => {
      const chat = state.chats[chatId];
      if (!chat) return state;
      if (contractState === "cancelled") {
        useRequestsStore.getState().updateRequestStatusByChat(chatId, "cancelled");
      } else if (contractState === "disputed") {
        useRequestsStore.getState().updateRequestStatusByChat(chatId, "disputed");
      }
      return {
        chats: {
          ...state.chats,
          [chatId]: { ...chat, contractState },
        },
      };
    }),

  acceptProposal: (chatId, proposalMessageId) =>
    set((state) => {
      const chat = state.chats[chatId];
      if (!chat) return state;
      if (chat.contractState !== "negotiating") return state;

      const proposalMessage = chat.messages.find(
        (m) => m.id === proposalMessageId && m.type === "proposal"
      );
      if (!proposalMessage || proposalMessage.proposalAmount == null)
        return state;

      const amount = proposalMessage.proposalAmount;

      async function notifyBackend() {
        // TODO:
        // POST /chats/:id/accept
      }

      const systemMessage: ChatMessage = {
        id: createMessageId(),
        type: "system",
        senderId: "system",
        content: `Propuesta aceptada por $${amount.toLocaleString()}`,
        createdAt: new Date().toISOString(),
        status: "read",
      };

      const nextChat = {
        ...chat,
        contractState: "accepted" as ContractState,
        messages: [...chat.messages, systemMessage],
      };
      useRequestsStore.getState().createRequestFromChat(nextChat, amount);

      return {
        chats: {
          ...state.chats,
          [chatId]: nextChat,
        },
      };
    }),

  startService: (chatId) =>
    set((state) => {
      const chat = state.chats[chatId];
      if (!chat) return state;
      if (chat.contractState !== "accepted") return state;

      async function notifyBackend() {
        // TODO:
        // PATCH /chats/:id/start
      }

      const systemMessage: ChatMessage = {
        id: createMessageId(),
        type: "system",
        senderId: "system",
        content: "El servicio ha iniciado",
        createdAt: new Date().toISOString(),
        status: "read",
      };

      useRequestsStore.getState().updateRequestStatusByChat(chatId, "in_progress");

      return {
        chats: {
          ...state.chats,
          [chatId]: {
            ...chat,
            contractState: "in_progress" as ContractState,
            messages: [...chat.messages, systemMessage],
          },
        },
      };
    }),

  finishService: (chatId) =>
    set((state) => {
      const chat = state.chats[chatId];
      if (!chat) return state;
      if (chat.contractState !== "in_progress") return state;

      async function notifyBackend() {
        // TODO:
        // PATCH /chats/:id/finish
      }

      const systemMessage: ChatMessage = {
        id: createMessageId(),
        type: "system",
        senderId: "system",
        content: "El servicio fue marcado como finalizado",
        createdAt: new Date().toISOString(),
        status: "read",
      };

      useRequestsStore.getState().updateRequestStatusByChat(chatId, "in_review");

      return {
        chats: {
          ...state.chats,
          [chatId]: {
            ...chat,
            contractState: "validation" as ContractState,
            messages: [...chat.messages, systemMessage],
          },
        },
      };
    }),

  confirmService: (chatId) =>
    set((state) => {
      const chat = state.chats[chatId];
      if (!chat) return state;
      if (chat.contractState !== "validation") return state;

      async function notifyBackend() {
        // TODO:
        // PATCH /chats/:id/confirm
      }

      const systemMessage: ChatMessage = {
        id: createMessageId(),
        type: "system",
        senderId: "system",
        content: "El servicio fue confirmado y completado",
        createdAt: new Date().toISOString(),
        status: "read",
      };

      useRequestsStore.getState().updateRequestStatusByChat(chatId, "completed");

      return {
        chats: {
          ...state.chats,
          [chatId]: {
            ...chat,
            contractState: "completed" as ContractState,
            messages: [...chat.messages, systemMessage],
          },
        },
      };
    }),

  getChatsForCurrentUser: () => {
    const { chats, currentUserId } = get();
    return Object.values(chats).filter((chat) =>
      chat.participants.some((p) => p.id === currentUserId)
    );
  },

  mergeChats: (chats) =>
    set((state) => {
      const next = { ...state.chats };
      for (const chat of chats) {
        next[chat.id] = chat;
      }
      return { chats: next };
    }),
}));
