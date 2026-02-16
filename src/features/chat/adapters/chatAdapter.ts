import type { Chat } from "@/src/store/chatStore";

/**
 * Maps backend API response to store Chat shape.
 * For now returns input unchanged; replace with real mapping when backend is ready.
 */
export function normalizeChatResponse(apiResponse: Chat): Chat {
  return apiResponse;
}
