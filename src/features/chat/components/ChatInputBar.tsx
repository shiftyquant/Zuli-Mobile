import React, { useState, useCallback } from "react";
import {
  View,
  Pressable,
  Text,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputContentSizeChangeEventData,
} from "react-native";
import { TextInput } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import { useChatStore } from "@/src/store/chatStore";
import type { ChatMessage } from "@/src/store/chatStore";
import { sendMessage as sendMessageApi } from "@/src/features/chat/api/chatApi";

const DISABLED_STATES = ["completed", "cancelled", "disputed"] as const;

const INPUT_MIN_HEIGHT = 40;
const INPUT_MAX_HEIGHT = 120;
const SEND_BUTTON_SIZE = 44;
const INPUT_VERTICAL_PADDING = 16;

const ZULI_BLUE = "#2563EB";

function createMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

type Props = {
  chatId: string;
  onOpenProposalSheet?: () => void;
};

export default function ChatInputBar({ chatId, onOpenProposalSheet }: Props) {
  const [messageText, setMessageText] = useState("");
  const [inputHeight, setInputHeight] = useState(INPUT_MIN_HEIGHT);

  const addMessage = useChatStore((s) => s.addMessage);
  const currentUserId = useChatStore((s) => s.currentUserId);
  const chat = useChatStore((s) => s.chats[chatId]);
  const contractState = chat?.contractState;

  const isDisabled =
    contractState != null &&
    (DISABLED_STATES as readonly string[]).includes(contractState);

  const handleContentSizeChange = useCallback(
    (e: NativeSyntheticEvent<TextInputContentSizeChangeEventData>) => {
      const { height } = e.nativeEvent.contentSize;
      const totalHeight = height + INPUT_VERTICAL_PADDING;
      const capped = Math.min(
        INPUT_MAX_HEIGHT,
        Math.max(INPUT_MIN_HEIGHT, totalHeight)
      );
      setInputHeight(capped);
    },
    []
  );

  const handleSend = () => {
    const trimmed = messageText.trim();
    if (trimmed === "" || isDisabled) return;

    const newMessage: ChatMessage = {
      id: createMessageId(),
      type: "text",
      senderId: currentUserId,
      content: trimmed,
      createdAt: new Date().toISOString(),
      status: "sent",
    };

    addMessage(chatId, newMessage);
    setMessageText("");
    setInputHeight(INPUT_MIN_HEIGHT);

    (async () => {
      try {
        await sendMessageApi(chatId, { content: trimmed });
      } catch {
        // TODO: rollback or show toast
      }
    })();
  };

  const handleProposal = () => {
    if (isDisabled) return;
    onOpenProposalSheet?.();
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={[styles.inputWrapper, { height: inputHeight }]}>
          <Pressable
            style={styles.cameraIconTouchable}
            disabled={isDisabled}
            onPress={() => {}}
          >
            <Ionicons
              name="camera-outline"
              size={24}
              color={isDisabled ? "#9ca3af" : "#6b7280"}
            />
          </Pressable>
          <View style={styles.inputInner}>
            <TextInput
              mode="outlined"
              placeholder="Escribe un mensaje..."
              value={messageText}
              onChangeText={setMessageText}
              onContentSizeChange={handleContentSizeChange}
              editable={!isDisabled}
              multiline
              scrollEnabled
              style={[styles.input, isDisabled && styles.inputDisabled]}
              dense
              outlineColor="transparent"
              activeOutlineColor="transparent"
              contentStyle={styles.inputContent}
            />
          </View>
        </View>
        <Pressable
          onPress={handleProposal}
          disabled={isDisabled}
          style={({ pressed }) => [
            styles.proposalButton,
            isDisabled && styles.proposalButtonDisabled,
            pressed && styles.proposalButtonPressed,
          ]}
        >
          <Text style={styles.proposalButtonText}>Propuesta</Text>
        </Pressable>
        <Pressable
          onPress={handleSend}
          disabled={isDisabled}
          style={({ pressed }) => [
            styles.sendButton,
            isDisabled && styles.sendButtonDisabled,
            pressed && styles.sendButtonPressed,
          ]}
        >
          <Ionicons name="paper-plane" size={22} color="#ffffff" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  inputWrapper: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderRadius: 24,
    minHeight: INPUT_MIN_HEIGHT,
    maxHeight: INPUT_MAX_HEIGHT,
    paddingHorizontal: 12,
    paddingVertical: 8,
    overflow: "hidden",
  },
  cameraIconTouchable: {
    paddingRight: 8,
    justifyContent: "center",
  },
  inputInner: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  input: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    backgroundColor: "transparent",
    minHeight: 24,
    maxHeight: INPUT_MAX_HEIGHT - 16,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontSize: 16,
  },
  inputDisabled: {
    opacity: 0.6,
  },
  inputContent: {
    textAlignVertical: "center",
    paddingVertical: 0,
  },
  proposalButton: {
    flexShrink: 0,
    backgroundColor: ZULI_BLUE,
    paddingHorizontal: 16,
    paddingVertical: 8,
    height: 44,
    minHeight: 44,
    maxHeight: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-end",
  },
  proposalButtonDisabled: {
    opacity: 0.5,
  },
  proposalButtonPressed: {
    opacity: 0.9,
  },
  proposalButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "500",
  },
  sendButton: {
    flexShrink: 0,
    width: SEND_BUTTON_SIZE,
    height: SEND_BUTTON_SIZE,
    minWidth: SEND_BUTTON_SIZE,
    minHeight: SEND_BUTTON_SIZE,
    maxWidth: SEND_BUTTON_SIZE,
    maxHeight: SEND_BUTTON_SIZE,
    borderRadius: SEND_BUTTON_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ZULI_BLUE,
    marginLeft: 4,
    alignSelf: "flex-end",
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonPressed: {
    opacity: 0.9,
  },
});
