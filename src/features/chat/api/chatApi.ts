import { useChatStore } from "@/src/store/chatStore";
import type { Chat } from "@/src/store/chatStore";
import { normalizeChatResponse } from "@/src/features/chat/adapters/chatAdapter";

export type SendMessagePayload = { content: string };
export type SendProposalPayload = { amount: number; message?: string };

/**
 * Fetch all chats for the current user.
 * For now returns store data; replace with GET /chats when backend is ready.
 */
export async function fetchChats(): Promise<Chat[]> {
  // TODO: GET /chats
  const chats = useChatStore.getState().getChatsForCurrentUser();
  return Promise.resolve(chats.map(normalizeChatResponse));
}

/**
 * Fetch a single chat by id.
 * For now returns store data; replace with GET /chats/:id when backend is ready.
 */
export async function fetchChatById(chatId: string): Promise<Chat | null> {
  // TODO: GET /chats/:id
  const chat = useChatStore.getState().chats[chatId] ?? null;
  if (!chat) return Promise.resolve(null);
  return Promise.resolve(normalizeChatResponse(chat));
}

/**
 * Send a text message.
 */
export async function sendMessage(
  _chatId: string,
  _payload: SendMessagePayload
): Promise<void> {
  // TODO: POST /chats/:id/messages
  return Promise.resolve();
}

/**
 * Send a proposal.
 */
export async function sendProposal(
  _chatId: string,
  _payload: SendProposalPayload
): Promise<void> {
  // TODO: POST /chats/:id/proposal
  return Promise.resolve();
}

/**
 * Accept a proposal.
 */
export async function acceptProposal(_chatId: string): Promise<void> {
  // TODO: POST /chats/:id/accept
  return Promise.resolve();
}

/**
 * Start service (accepted -> in_progress).
 */
export async function startService(_chatId: string): Promise<void> {
  // TODO: PATCH /chats/:id/start
  return Promise.resolve();
}

/**
 * Finish service (in_progress -> validation).
 */
export async function finishService(_chatId: string): Promise<void> {
  // TODO: PATCH /chats/:id/finish
  return Promise.resolve();
}

/**
 * Confirm service (validation -> completed).
 */
export async function confirmService(_chatId: string): Promise<void> {
  // TODO: PATCH /chats/:id/confirm
  return Promise.resolve();
}
