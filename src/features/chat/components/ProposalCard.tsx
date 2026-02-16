import React from "react";
import { View, Text } from "react-native";
import { Button } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import { useChatStore } from "@/src/store/chatStore";
import type { ChatMessage } from "@/src/store/chatStore";
import { acceptProposal as acceptProposalApi } from "@/src/features/chat/api/chatApi";

type Props = {
  message: ChatMessage;
  chatId: string;
  onCounterProposal?: (amount: number) => void;
};

export default function ProposalCard({
  message,
  chatId,
  onCounterProposal,
}: Props) {
  const acceptProposal = useChatStore((s) => s.acceptProposal);
  const currentUserId = useChatStore((s) => s.currentUserId);
  const chat = useChatStore((s) => s.chats[chatId]);
  const contractState = chat?.contractState ?? "negotiating";
  const isNegotiating = contractState === "negotiating";
  const isFromCurrentUser = message.senderId === currentUserId;
  const showActions =
    !isFromCurrentUser && isNegotiating && onCounterProposal != null;

  const handleAccept = () => {
    if (!isNegotiating) return;
    acceptProposal(chatId, message.id);
    (async () => {
      try {
        await acceptProposalApi(chatId);
      } catch {
        // TODO: rollback or show toast
      }
    })();
  };

  const handleCounter = () => {
    if (!isNegotiating) return;
    onCounterProposal?.(message.proposalAmount ?? 0);
  };

  const amountLabel =
    message.proposalAmount != null
      ? `$${message.proposalAmount.toLocaleString()}`
      : "";
  const topLabel = isFromCurrentUser
    ? "Hiciste una propuesta"
    : "Propuesta recibida";

  return (
    <View className="my-3 overflow-hidden rounded-2xl bg-white shadow-sm">
      <View className="p-4">
        <View className="flex-row items-start">
          <View className="h-8 w-8 shrink-0 rounded-full bg-zuli-neutral-200" />
          <View className="ml-3 flex-1 min-w-0">
            <Text className="text-sm text-zuli-text-muted">{topLabel}</Text>
            {amountLabel ? (
              <Text className="mt-1 text-xl font-bold text-zuli-text-primary">
                {amountLabel}
              </Text>
            ) : null}
          </View>
        </View>

        {message.content != null && message.content !== "" && (
          <Text className="mt-3 text-sm leading-5 text-zuli-text-secondary">
            {message.content}
          </Text>
        )}

        {showActions && (
          <View className="mt-4 flex-row gap-2">
            <Button mode="outlined" onPress={handleAccept} compact>
              Aceptar
            </Button>
            <Button mode="outlined" onPress={handleCounter} compact>
              Contraoferta
            </Button>
          </View>
        )}

        {!isFromCurrentUser && isNegotiating && !showActions && (
          <Text className="mt-2 text-xs text-zuli-text-muted">
            Esperando respuesta
          </Text>
        )}
      </View>

      {isNegotiating && (
        <View className="flex-row items-center gap-2 rounded-b-2xl bg-zuli-primary-100 px-4 py-2.5">
          <Ionicons name="time-outline" size={16} color="#3b82f6" />
          <Text className="text-sm text-zuli-primary-700">
            Esperando respuesta del usuario
          </Text>
        </View>
      )}
    </View>
  );
}
