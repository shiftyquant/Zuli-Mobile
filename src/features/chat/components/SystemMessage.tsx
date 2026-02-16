import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ChatMessage } from "@/src/store/chatStore";

type Props = {
  message: ChatMessage;
};

const isAgreementMessage = (content: string | undefined) =>
  content != null &&
  (content.includes("Se acordaron") || content.includes("aceptada"));

function parseAmount(content: string): string | null {
  const match = content.match(/\$[\d,]+/);
  return match ? match[0] : null;
}

export default function SystemMessage({ message }: Props) {
  const content = message.content ?? "";
  const isAgreement = isAgreementMessage(content);
  const amount = isAgreement ? parseAmount(content) : null;
  const textWithoutAmount = amount
    ? content.replace(amount, "").trim()
    : content;

  if (isAgreement && amount) {
    return (
      <View className="my-3 items-center">
        <View className="rounded-full bg-zuli-neutral-100 px-4 py-2">
          <View className="flex-row items-center gap-2">
            <Ionicons name="checkmark-circle" size={16} color="#3b82f6" />
            <Text className="text-xs text-zuli-text-muted">
              {textWithoutAmount}{" "}
              <Text className="font-semibold text-zuli-text-primary">
                {amount}
              </Text>
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="my-3 items-center">
      <View className="rounded-full bg-zuli-neutral-100 px-4 py-2">
        <Text className="text-xs text-zuli-text-muted">{content}</Text>
      </View>
    </View>
  );
}
