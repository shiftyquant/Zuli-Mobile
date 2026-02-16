import React, { useEffect, useMemo, useRef, useCallback, useState } from "react";
import {
  View,
  FlatList,
  ListRenderItem,
  Keyboard,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { useChatStore } from "@/src/store/chatStore";
import type { ChatMessage } from "@/src/store/chatStore";
import { fetchChatById } from "@/src/features/chat/api/chatApi";
import ChatHeader from "@/src/features/chat/components/ChatHeader";
import ContractStatusBanner from "@/src/features/chat/components/ContractStatusBanner";
import ChatInputBar from "@/src/features/chat/components/ChatInputBar";
import MessageBubble from "@/src/features/chat/components/MessageBubble";
import ProposalCard from "@/src/features/chat/components/ProposalCard";
import ProposalBottomSheet from "@/src/features/chat/components/ProposalBottomSheet";
import SystemMessage from "@/src/features/chat/components/SystemMessage";

type Props = {
  chatId: string;
};

export default function ProviderChatDetailScreen({ chatId }: Props) {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [proposalSheetInitialAmount, setProposalSheetInitialAmount] = useState<
    number | null
  >(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const setActiveChat = useChatStore((s) => s.setActiveChat);
  const mergeChats = useChatStore((s) => s.mergeChats);
  const chat = useChatStore((s) => s.chats[chatId]);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const messagesSortedDesc = useMemo(() => {
    const list = chat?.messages ?? [];
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [chat?.messages]);

  const openProposalSheet = useCallback((initialAmount?: number) => {
    if (initialAmount != null) {
      setProposalSheetInitialAmount(initialAmount);
    }
    bottomSheetRef.current?.present();
  }, []);

  const handleCounterProposal = useCallback((amount: number) => {
    setProposalSheetInitialAmount(amount);
    bottomSheetRef.current?.present();
  }, []);

  const handleProposalSheetDismiss = useCallback(() => {
    setProposalSheetInitialAmount(null);
  }, []);

  const renderMessage = useCallback(
    ({ item }: { item: ChatMessage }) => {
      switch (item.type) {
        case "text":
          return <MessageBubble message={item} />;
        case "proposal":
          return (
            <ProposalCard
              message={item}
              chatId={chatId}
              onCounterProposal={handleCounterProposal}
            />
          );
        case "system":
          return <SystemMessage message={item} />;
        default:
          return null;
      }
    },
    [chatId, handleCounterProposal]
  );

  useEffect(() => {
    setActiveChat(chatId);
    return () => setActiveChat(null);
  }, [chatId, setActiveChat]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const fetched = await fetchChatById(chatId);
        if (!cancelled && fetched) mergeChats([fetched]);
      } catch {
        // TODO: rollback or show toast; fallback to existing store (no op)
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chatId, mergeChats]);

  return (
    <SafeAreaView className="flex-1 bg-zuli-neutral-50" edges={["top", "bottom"]}>
      <BottomSheetModalProvider>
        <View
          className="flex-1 pt-5 bg-zuli-neutral-50"
          style={{ paddingBottom: keyboardHeight }}
        >
          <ChatHeader chatId={chatId} />
          <ContractStatusBanner />
          <FlatList
            data={messagesSortedDesc}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage as ListRenderItem<ChatMessage>}
            inverted
            removeClippedSubviews
            initialNumToRender={20}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          />
          <ChatInputBar
            chatId={chatId}
            onOpenProposalSheet={() => openProposalSheet()}
          />
        </View>
        <ProposalBottomSheet
          chatId={chatId}
          bottomSheetRef={bottomSheetRef}
          initialAmount={proposalSheetInitialAmount}
          onDismiss={handleProposalSheetDismiss}
        />
      </BottomSheetModalProvider>
    </SafeAreaView>
  );
}
