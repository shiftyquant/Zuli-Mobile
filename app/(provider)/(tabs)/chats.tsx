import { router } from "expo-router";
import ChatListScreen from "@/src/features/chat/screens/ChatListScreen";

export default function ProviderChatsRoute() {
  return (
    <ChatListScreen
      onNavigateToChat={(chatId) =>
        router.push({
          pathname: "/(provider)/chats/[id]",
          params: { id: chatId },
        })
      }
    />
  );
}
