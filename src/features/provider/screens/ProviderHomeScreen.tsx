import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, Switch } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import { useChatStore } from "@/src/store/chatStore";
import type { ContractState } from "@/src/store/chatStore";

// ---------------------------------------------------------------------------
// Types (ready for GET /provider/dashboard)
// ---------------------------------------------------------------------------

export type ConversationPreview = {
  id: string;
  name: string;
  lastMessage: string;
  minutesAgo: number;
  unreadCount?: number;
  contractState?: ContractState;
};

export type CurrentService = {
  id: string;
  clientName: string;
  serviceName: string;
  minutesAgo: number;
  earningsFormatted: string;
};

export type UpcomingService = {
  id: string;
  clientName: string;
  serviceName: string;
  scheduledAt: string;
};

export type ProviderDashboard = {
  availability: boolean;
  conversations: ConversationPreview[];
  currentService?: CurrentService | null;
  upcomingServices: UpcomingService[];
};

// ---------------------------------------------------------------------------
// Placeholders (replace with API later)
// ---------------------------------------------------------------------------

async function fetchDashboard(): Promise<ProviderDashboard> {
  // TODO: GET /provider/dashboard
  return {
    availability: true,
    conversations: [],
    currentService: {
      id: "cs1",
      clientName: "Gerard Piqué",
      serviceName: "Técnico en computador",
      minutesAgo: 15,
      earningsFormatted: "+65,000",
    },
    upcomingServices: [
      {
        id: "us1",
        clientName: "Arnold Schwarzenegger",
        serviceName: "Técnico en Fotocopiadora",
        scheduledAt: "Hoy a las 3:30 PM",
      },
    ],
  };
}

async function updateAvailability(_value: boolean): Promise<void> {
  // TODO: PATCH /provider/availability
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const GREETING = "Hola Prestador";
const AVAILABILITY_LABEL = "Disponible";
const AVAILABILITY_SUBTITLE =
  "Puedes recibir mensajes y solicitudes nuevas";
const CONVERSATIONS_TITLE = "Conversaciones activas";
const CONVERSATIONS_SUBTITLE = "Usuarios interesados en tus servicios";
const CURRENT_SERVICE_TITLE = "Servicio en curso";
const UPCOMING_SERVICES_TITLE = "Próximos servicios";

const MAX_LAST_MESSAGE_LENGTH = 28;
const MAX_NAME_LENGTH = 18;

const ACTIVE_CONTRACT_STATES: ContractState[] = [
  "negotiating",
  "accepted",
  "in_progress",
];

function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return `${str.slice(0, max - 3)}...`;
}

function getOtherParticipantDisplayName(participantId: string): string {
  if (!participantId) return "Chat";
  return participantId.startsWith("user-") ? "Usuario" : participantId;
}

function lastMessagePreview(
  last: { type: string; content?: string; proposalAmount?: number } | undefined
): string {
  if (!last) return "";
  if (last.type === "text" && last.content) return last.content;
  if (last.type === "proposal" && last.proposalAmount != null)
    return `Propuesta: $${last.proposalAmount.toLocaleString()}`;
  if (last.type === "system" && last.content) return last.content;
  return "Mensaje";
}

function contractStateLabel(state: ContractState): string {
  const labels: Record<ContractState, string> = {
    negotiating: "En negociación",
    accepted: "Aceptado",
    in_progress: "En curso",
    validation: "Validación",
    completed: "Completado",
    disputed: "Disputado",
    cancelled: "Cancelado",
  };
  return labels[state] ?? state;
}

// ---------------------------------------------------------------------------
// Subcomponents
// ---------------------------------------------------------------------------

function AvatarPlaceholder({ size = 40 }: { size?: number }) {
  return (
    <View
      className="rounded-full bg-zuli-neutral-200 shrink-0"
      style={{ width: size, height: size }}
    />
  );
}

function ConversationRow({
  item,
  onPress,
}: {
  item: ConversationPreview;
  onPress: () => void;
}) {
  const timeLabel =
    item.minutesAgo < 60
      ? `Hace ${item.minutesAgo} min`
      : `Hace ${Math.floor(item.minutesAgo / 60)} h`;

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center py-3 border-b border-zuli-border last:border-b-0"
    >
      <AvatarPlaceholder size={44} />
      <View className="flex-1 ml-3 min-w-0">
        <View className="flex-row items-center gap-2 flex-wrap">
          <Text className="text-base font-medium text-zuli-text-primary" numberOfLines={1}>
            {item.name}
          </Text>
          {item.contractState != null && (
            <View className="rounded-full bg-zuli-neutral-100 px-2 py-0.5">
              <Text className="text-xs text-zuli-text-muted" numberOfLines={1}>
                {contractStateLabel(item.contractState)}
              </Text>
            </View>
          )}
        </View>
        <Text className="text-sm text-zuli-text-muted mt-0.5" numberOfLines={1}>
          {truncate(item.lastMessage, MAX_LAST_MESSAGE_LENGTH)}
        </Text>
      </View>
      <View className="items-end shrink-0 ml-2">
        <Text className="text-xs text-zuli-text-muted">{timeLabel}</Text>
        {item.unreadCount != null && item.unreadCount > 0 ? (
          <View className="mt-1 w-5 h-5 rounded-full bg-zuli-primary-500 items-center justify-center">
            <Text className="text-xs font-semibold text-white">
              {item.unreadCount}
            </Text>
          </View>
        ) : (
          <View className="mt-1">
            <Ionicons name="checkmark-done" size={18} color="#3b82f6" />
          </View>
        )}
      </View>
    </Pressable>
  );
}

function CurrentServiceCard({
  service,
  onPress,
}: {
  service: CurrentService;
  onPress: () => void;
}) {
  const timeLabel =
    service.minutesAgo < 60
      ? `Hace ${service.minutesAgo} min`
      : `Hace ${Math.floor(service.minutesAgo / 60)} h`;

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center py-3 border border-zuli-border rounded-xl px-4 bg-white"
    >
      <AvatarPlaceholder size={44} />
      <View className="flex-1 ml-3 min-w-0">
        <Text className="text-base font-medium text-zuli-text-primary" numberOfLines={1}>
          {service.clientName}
        </Text>
        <Text className="text-sm text-zuli-text-muted mt-0.5" numberOfLines={1}>
          {service.serviceName}
        </Text>
      </View>
      <View className="items-end shrink-0 ml-2">
        <Text className="text-xs text-zuli-text-muted">{timeLabel}</Text>
        <Text className="text-base font-semibold text-green-600 mt-0.5">
          {service.earningsFormatted}
        </Text>
      </View>
    </Pressable>
  );
}

function UpcomingServiceRow({
  item,
  onPress,
}: {
  item: UpcomingService;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center py-3 border-b border-zuli-border last:border-b-0"
    >
      <AvatarPlaceholder size={44} />
      <View className="flex-1 ml-3 min-w-0">
        <Text className="text-base font-medium text-zuli-text-primary" numberOfLines={1}>
          {truncate(item.clientName, MAX_NAME_LENGTH)}
        </Text>
        <Text className="text-sm text-zuli-text-muted mt-0.5" numberOfLines={1}>
          {truncate(item.serviceName, MAX_NAME_LENGTH)}
        </Text>
      </View>
      <View className="flex-row items-center shrink-0 ml-2">
        <Text className="text-xs text-zuli-text-muted mr-1">
          {item.scheduledAt}
        </Text>
        <Ionicons name="chevron-forward" size={18} color="#6b7280" />
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function ProviderHomeScreen() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<ProviderDashboard | null>(null);
  const [isAvailable, setIsAvailable] = useState(true);

  const chats = useChatStore((s) => s.chats);
  const currentUserId = useChatStore((s) => s.currentUserId);

  const activeConversations = useMemo(() => {
    const list = Object.values(chats).filter(
      (chat) =>
        chat.participants.some((p) => p.id === currentUserId) &&
        ACTIVE_CONTRACT_STATES.includes(chat.contractState)
    );
    const withLast = list.map((chat) => {
      const sorted = [...(chat.messages ?? [])].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      const last = sorted[0];
      const lastDate = last ? new Date(last.createdAt).getTime() : 0;
      const minutesAgo = Math.max(
        0,
        Math.floor((Date.now() - lastDate) / 60_000)
      );
      const unreadCount = (chat.messages ?? []).filter(
        (m) => m.senderId !== currentUserId && m.status !== "read"
      ).length;
      const otherId =
        chat.participants.find((p) => p.id !== currentUserId)?.id ?? "";
      return {
        id: chat.id,
        name: getOtherParticipantDisplayName(otherId),
        lastMessage: lastMessagePreview(last),
        minutesAgo,
        unreadCount: unreadCount > 0 ? unreadCount : undefined,
        contractState: chat.contractState,
      } satisfies ConversationPreview;
    });
    withLast.sort((a, b) => a.minutesAgo - b.minutesAgo);
    return withLast.slice(0, 3);
  }, [chats, currentUserId]);

  const loadDashboard = useCallback(async () => {
    const data = await fetchDashboard();
    setDashboard(data);
    setIsAvailable(data.availability);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAvailabilityChange = useCallback(
    async (value: boolean) => {
      setIsAvailable(value);
      await updateAvailability(value);
    },
    []
  );

  const handleConversationPress = useCallback(
    (id: string) => {
      router.push(`/chats/${id}` as Parameters<typeof router.push>[0]);
    },
    [router]
  );

  const handleCurrentServicePress = useCallback(
    (id: string) => {
      router.push(
        `/provider/service/${id}` as Parameters<typeof router.push>[0]
      );
    },
    [router]
  );

  const handleUpcomingServicePress = useCallback(
    (id: string) => {
      router.push(
        `/provider/service/${id}` as Parameters<typeof router.push>[0]
      );
    },
    [router]
  );

  if (dashboard === null) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-zuli-text-muted">Cargando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-5 pb-4">
          {/* 1. Header */}
          <View className="flex-row items-center justify-between mb-5">
            <Text className="text-2xl font-bold text-zuli-text-primary">
              {GREETING}
            </Text>
            <AvatarPlaceholder size={44} />
          </View>

          {/* 2. Availability Card */}
          <Card className="rounded-xl border border-zuli-border bg-white overflow-hidden mb-6">
            <Card.Content className="p-4 flex-row items-center">
              <View className="flex-1">
                <View className="flex-row items-center gap-3">
                  <Switch
                    value={isAvailable}
                    onValueChange={handleAvailabilityChange}
                    color="#3b82f6"
                  />
                  <Text className="text-base font-semibold text-zuli-text-primary">
                    {AVAILABILITY_LABEL}
                  </Text>
                </View>
                <Text className="text-sm text-zuli-text-muted mt-1 ml-0">
                  {AVAILABILITY_SUBTITLE}
                </Text>
              </View>
            </Card.Content>
          </Card>

          {/* 3. Conversaciones activas */}
          <Text className="text-lg font-bold text-zuli-text-primary mb-1">
            {CONVERSATIONS_TITLE}
          </Text>
          <Text className="text-sm text-zuli-text-muted mb-3">
            {CONVERSATIONS_SUBTITLE}
          </Text>
          <View className="rounded-xl border border-zuli-border bg-white overflow-hidden mb-6 px-4">
            {activeConversations.length === 0 ? (
              <View className="py-4">
                <Text className="text-sm text-zuli-text-muted text-center">
                  No hay conversaciones activas
                </Text>
              </View>
            ) : (
              activeConversations.map((item) => (
                <ConversationRow
                  key={item.id}
                  item={item}
                  onPress={() => handleConversationPress(item.id)}
                />
              ))
            )}
          </View>

          {/* 4. Servicio en curso (conditional) */}
          {dashboard.currentService != null && (
            <>
              <Text className="text-lg font-bold text-zuli-text-primary mb-3">
                {CURRENT_SERVICE_TITLE}
              </Text>
              <View className="mb-6">
                <CurrentServiceCard
                  service={dashboard.currentService}
                  onPress={() =>
                    handleCurrentServicePress(dashboard.currentService!.id)
                  }
                />
              </View>
            </>
          )}

          {/* 5. Próximos servicios */}
          <Text className="text-lg font-bold text-zuli-text-primary mb-3">
            {UPCOMING_SERVICES_TITLE}
          </Text>
          <View className="rounded-xl border border-zuli-border bg-white overflow-hidden px-4">
            {dashboard.upcomingServices.map((item) => (
              <UpcomingServiceRow
                key={item.id}
                item={item}
                onPress={() => handleUpcomingServicePress(item.id)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
