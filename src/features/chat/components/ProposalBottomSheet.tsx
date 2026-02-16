import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { TextInput, Button, Text } from "react-native-paper";
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";
import type { BottomSheetBackdropProps } from "@gorhom/bottom-sheet";
import { useChatStore } from "@/src/store/chatStore";
import type { ChatMessage } from "@/src/store/chatStore";
import { sendProposal as sendProposalApi } from "@/src/features/chat/api/chatApi";

const SNAP_POINTS = ["40%"];

function createMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

type Props = {
  chatId: string;
  bottomSheetRef: React.RefObject<BottomSheetModal | null>;
  initialAmount?: number | null;
  onDismiss?: () => void;
};

function renderBackdrop(props: BottomSheetBackdropProps) {
  return (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
    />
  );
}

export default function ProposalBottomSheet({
  chatId,
  bottomSheetRef,
  initialAmount,
  onDismiss,
}: Props) {
  const [amountText, setAmountText] = useState("");
  const [messageText, setMessageText] = useState("");

  const addMessage = useChatStore((s) => s.addMessage);
  const currentUserId = useChatStore((s) => s.currentUserId);
  const chat = useChatStore((s) => s.chats[chatId]);
  const contractState = chat?.contractState;
  const canSubmit = contractState === "negotiating";

  useEffect(() => {
    if (initialAmount != null) {
      setAmountText(String(initialAmount));
    }
  }, [initialAmount]);

  const resetForm = useCallback(() => {
    setAmountText("");
    setMessageText("");
    onDismiss?.();
  }, [onDismiss]);

  const handleSubmit = useCallback(() => {
    if (!canSubmit) return;

    const parsed = parseInt(amountText.replace(/\D/g, ""), 10) || 0;
    if (parsed <= 0) return;

    const newMessage: ChatMessage = {
      id: createMessageId(),
      type: "proposal",
      senderId: currentUserId,
      proposalAmount: parsed,
      content: messageText.trim() || undefined,
      createdAt: new Date().toISOString(),
      status: "sent",
    };

    addMessage(chatId, newMessage);
    bottomSheetRef.current?.dismiss();
    resetForm();

    (async () => {
      try {
        await sendProposalApi(chatId, {
          amount: parsed,
          message: messageText.trim() || undefined,
        });
      } catch {
        // TODO: rollback or show toast
      }
    })();
  }, [amountText, messageText, canSubmit, chatId, addMessage, currentUserId, bottomSheetRef, resetForm]);

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      snapPoints={SNAP_POINTS}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      onDismiss={resetForm}
    >
      <BottomSheetView style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          Enviar propuesta
        </Text>

        <TextInput
          mode="outlined"
          label="Monto"
          placeholder="0"
          value={amountText}
          onChangeText={setAmountText}
          keyboardType="numeric"
          editable={canSubmit}
          style={styles.input}
          dense
        />

        <TextInput
          mode="outlined"
          label="Mensaje opcional"
          placeholder="Mensaje opcional"
          value={messageText}
          onChangeText={setMessageText}
          multiline
          numberOfLines={3}
          editable={canSubmit}
          style={styles.input}
          dense
        />

        <Button
          mode="contained"
          onPress={handleSubmit}
          disabled={!canSubmit}
          style={styles.button}
        >
          Enviar propuesta
        </Button>
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  title: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
  },
  button: {
    marginTop: 8,
  },
});
