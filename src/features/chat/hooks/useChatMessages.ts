import { useChatStore } from "@/src/store/chatStore";

export function useChatMessages(chatId: string | undefined) {
  const chats = useChatStore((s) => s.chats);
  const chat = chatId ? chats[chatId] : undefined;
  const messages = chat?.messages ?? [];
  return { messages, chat };
}
