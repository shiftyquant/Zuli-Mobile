import React from "react";
import { View, Text } from "react-native";
import { useChatStore } from "@/src/store/chatStore";
import type { ChatMessage } from "@/src/store/chatStore";
import { format } from "date-fns";

type Props = {
  message: ChatMessage;
};

export default function MessageBubble({ message }: Props) {
  const currentUserId = useChatStore((s) => s.currentUserId);
  const isFromCurrentUser = message.senderId === currentUserId;
  const timeLabel = message.createdAt
    ? format(new Date(message.createdAt), "HH:mm")
    : "";

  return (
    <View
      className={`mb-2 max-w-[80%] rounded-2xl px-4 py-2.5 ${
        isFromCurrentUser
          ? "self-end rounded-br-md bg-zuli-primary-100"
          : "self-start rounded-bl-md bg-zuli-neutral-100"
      }`}
    >
      <Text
        className={`text-sm text-zuli-text-primary ${
          isFromCurrentUser ? "text-right" : "text-left"
        }`}
      >
        {message.content ?? ""}
      </Text>
      <Text
        className={`mt-1 text-xs text-zuli-text-muted ${
          isFromCurrentUser ? "text-right" : "text-left"
        }`}
      >
        {timeLabel}
      </Text>
    </View>
  );
}
