import React, { useMemo, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  ListRenderItem,
} from "react-native";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { useChatStore } from "@/src/store/chatStore";
import type { Chat, ChatMessage, ContractState } from "@/src/store/chatStore";
import { fetchChats as fetchChatsApi } from "@/src/features/chat/api/chatApi";

type SegmentTab = "Solicitudes" | "Activos" | "Finalizados";

const SEGMENT_TABS: SegmentTab[] = ["Solicitudes", "Activos", "Finalizados"];

const SOLICITUDES_STATES: ContractState[] = ["negotiating"];
const ACTIVOS_STATES: ContractState[] = ["accepted", "in_progress", "validation"];
const FINALIZADOS_STATES: ContractState[] = ["completed", "cancelled", "disputed"];

function contractStateToSegment(state: ContractState): SegmentTab {
  if (SOLICITUDES_STATES.includes(state)) return "Solicitudes";
  if (ACTIVOS_STATES.includes(state)) return "Activos";
  return "Finalizados";
}

type PillConfig = {
  label: string;
  bgClass: string;
  textClass: string;
};

const STATUS_PILL: Record<ContractState, PillConfig> = {
  negotiating: {
    label: "Nueva solicitud",
    bgClass: "bg-zuli-primary-100",
    textClass: "text-zuli-primary-700",
  },
  accepted: {
    label: "Aceptado",
    bgClass: "bg-zuli-primary-100",
    textClass: "text-zuli-primary-700",
  },
  in_progress: {
    label: "En camino",
    bgClass: "bg-zuli-primary-100",
    textClass: "text-zuli-primary-700",
  },
  validation: {
    label: "Próximo",
    bgClass: "bg-zuli-primary-50",
    textClass: "text-zuli-primary-700",
  },
  completed: {
    label: "Finalizado",
    bgClass: "bg-green-100",
    textClass: "text-green-800",
  },
  cancelled: {
    label: "Cerrado",
    bgClass: "bg-zuli-neutral-100",
    textClass: "text-zuli-neutral-700",
  },
  disputed: {
    label: "Disputa",
    bgClass: "bg-red-100",
    textClass: "text-red-800",
  },
};

export type ChatPreview = {
  id: string;
  otherParticipantId: string;
  lastMessage: ChatMessage | undefined;
  unreadCount: number;
  contractState: ContractState;
};

function lastMessageFromChat(chat: Chat): ChatMessage | undefined {
  if (chat.messages.length === 0) return undefined;
  return [...chat.messages].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0];
}

function buildPreview(chat: Chat, currentUserId: string): ChatPreview {
  const otherParticipantId =
    chat.participants.find((p) => p.id !== currentUserId)?.id ?? "";
  const lastMessage = lastMessageFromChat(chat);
  const unreadCount = chat.messages.filter(
    (m) => m.senderId !== currentUserId && m.status !== "read"
  ).length;

  return {
    id: chat.id,
    otherParticipantId,
    lastMessage,
    unreadCount,
    contractState: chat.contractState,
  };
}

function formatTimestamp(createdAt: string | undefined): string {
  if (!createdAt) return "";
  const date = new Date(createdAt);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  if (diffDays < 1) {
    return formatDistanceToNow(date, { addSuffix: true, locale: es });
  }
  if (diffDays < 7) {
    return format(date, "EEEE", { locale: es });
  }
  return format(date, "d MMM", { locale: es });
}

function ChatRow({
  preview,
  onPress,
}: {
  preview: ChatPreview;
  onPress: () => void;
}) {
  const msg = preview.lastMessage;
  const lastContent = msg
    ? msg.type === "text"
      ? msg.content ?? ""
      : msg.type === "proposal"
        ? `Propuesta: $${(msg.proposalAmount ?? 0).toLocaleString()}`
        : msg.content ?? ""
    : "";
  const timeLabel = msg?.createdAt != null ? formatTimestamp(msg.createdAt) : "";
  const pill = STATUS_PILL[preview.contractState];

  return (
    <Pressable
      onPress={onPress}
      className="mb-2 flex-row items-center rounded-xl bg-white p-3 shadow-sm"
      android_ripple={{ color: "#f3f4f6" }}
    >
      <View className="h-12 w-12 shrink-0 rounded-full bg-zuli-neutral-200" />
      <View className="ml-3 flex-1 min-w-0">
        <Text className="text-base font-semibold text-zuli-text-primary" numberOfLines={1}>
          {preview.otherParticipantId}
        </Text>
        <Text className="mt-0.5 text-sm text-zuli-text-muted" numberOfLines={1}>
          {lastContent || " "}
        </Text>
      </View>
      <View className="ml-2 items-end">
        <View className={`rounded-full px-2 py-0.5 ${pill.bgClass}`}>
          <Text className={`text-xs font-medium ${pill.textClass}`} numberOfLines={1}>
            {pill.label}
          </Text>
        </View>
        {timeLabel ? (
          <Text className="mt-1 text-xs text-zuli-text-muted">{timeLabel}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

type ChatListScreenProps = {
  onNavigateToChat?: (chatId: string) => void;
};

export default function ChatListScreen(props?: ChatListScreenProps) {
  const { onNavigateToChat } = props ?? {};
  const [selectedTab, setSelectedTab] = useState<SegmentTab>("Solicitudes");
  const chats = useChatStore((s) => s.chats);
  const currentUserId = useChatStore((s) => s.currentUserId);
  const mergeChats = useChatStore((s) => s.mergeChats);

  const allPreviews = useMemo(() => {
    const list = Object.values(chats).filter((chat) =>
      chat.participants.some((p) => p.id === currentUserId)
    );
    return list.map((chat) => buildPreview(chat, currentUserId));
  }, [chats, currentUserId]);

  const segmentStates = useMemo(() => {
    switch (selectedTab) {
      case "Solicitudes":
        return SOLICITUDES_STATES;
      case "Activos":
        return ACTIVOS_STATES;
      case "Finalizados":
        return FINALIZADOS_STATES;
      default:
        return [];
    }
  }, [selectedTab]);

  const filteredPreviews = useMemo(() => {
    return allPreviews.filter((p) => segmentStates.includes(p.contractState));
  }, [allPreviews, segmentStates]);

 useEffect(() => {
   let cancelled = false;
     (async () => {
      try {
        const result = await fetchChatsApi();
        if (!cancelled) mergeChats(result);
      } catch {
        // TODO: rollback or show toast; fallback to current store (no op)
      }
    })();
   return () => {
     cancelled = true;
   };
}, [mergeChats]);

  const renderItem: ListRenderItem<ChatPreview> = ({ item }) => (
    <ChatRow
      preview={item}
      onPress={() => onNavigateToChat?.(item.id)}
    />
  );

  return (
    <View className="flex-1 bg-zuli-neutral-50">
      <View className="bg-white px-4 pt-4 pb-3">
        <Text className="text-xl font-bold text-zuli-text-primary">Chats</Text>
        <View className="mt-3 flex-row rounded-xl bg-zuli-neutral-100 p-1">
          {SEGMENT_TABS.map((tab) => {
            const isActive = selectedTab === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setSelectedTab(tab)}
                className={`flex-1 items-center rounded-lg py-2 ${
                  isActive ? "bg-white shadow-sm" : ""
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    isActive ? "text-zuli-text-primary" : "text-zuli-text-muted"
                  }`}
                >
                  {tab}
                </Text>
                {isActive ? (
                  <View className="mt-1 h-0.5 w-8 rounded-full bg-zuli-primary-500" />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="flex-1 px-4 pt-4">
        <Text className="mb-3 text-sm font-semibold text-zuli-text-primary">
          {selectedTab}
        </Text>
        <FlatList
          data={filteredPreviews}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={
            filteredPreviews.length === 0 ? { flexGrow: 1, justifyContent: "center" } : { paddingBottom: 24 }
          }
          ListEmptyComponent={
            <Text className="text-center text-sm text-zuli-text-muted">
              No hay conversaciones
            </Text>
          }
        />
      </View>
    </View>
  );
}
