import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useChatStore } from "@/src/store/chatStore";

type Props = {
  chatId: string;
};

export default function ChatHeader({ chatId }: Props) {
  const router = useRouter();
  const chat = useChatStore((s) => s.chats[chatId]);
  const currentUserId = useChatStore((s) => s.currentUserId);

  const otherParticipantId =
    chat?.participants.find((p) => p.id !== currentUserId)?.id ?? "";
  const displayName = otherParticipantId || "Chat";
  const roleLabel = "Usuario";

  return (
    <View className="bg-white">
      <View className="flex-row items-center px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          className="mr-3 p-1"
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </Pressable>
        <View className="h-10 w-10 rounded-full bg-zuli-neutral-200" />
        <View className="ml-3 flex-1 min-w-0">
          <Text
            className="text-base font-semibold text-zuli-text-primary"
            numberOfLines={1}
          >
            {displayName}
          </Text>
          <Text className="text-xs text-zuli-text-muted">{roleLabel}</Text>
        </View>
      </View>
      <View className="h-px w-full bg-zuli-border" />
    </View>
  );
}
