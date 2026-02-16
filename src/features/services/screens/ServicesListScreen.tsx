import React, { useMemo, useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRequestsStore } from "@/src/store/requestsStore";
import { useChatStore } from "@/src/store/chatStore";
import type { Request, RequestStatus } from "@/src/store/requestsStore";

// ---------------------------------------------------------------------------
// Placeholder (future backend)
// ---------------------------------------------------------------------------

async function fetchServices() {
  // TODO: GET /requests
  return [];
}

// ---------------------------------------------------------------------------
// Segmentation
// ---------------------------------------------------------------------------

type SegmentTab = "Programados" | "En curso" | "En revisión" | "Finalizados";

const SEGMENT_TABS: SegmentTab[] = [
  "Programados",
  "En curso",
  "En revisión",
  "Finalizados",
];

const SCHEDULED_STATUSES: RequestStatus[] = ["scheduled"];
const IN_PROGRESS_STATUSES: RequestStatus[] = ["in_progress"];
const IN_REVIEW_STATUSES: RequestStatus[] = ["in_review"];
const FINALIZED_STATUSES: RequestStatus[] = ["completed", "cancelled", "disputed"];

function getStatusesForSegment(tab: SegmentTab): RequestStatus[] {
  switch (tab) {
    case "Programados":
      return SCHEDULED_STATUSES;
    case "En curso":
      return IN_PROGRESS_STATUSES;
    case "En revisión":
      return IN_REVIEW_STATUSES;
    case "Finalizados":
      return FINALIZED_STATUSES;
    default:
      return [];
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getClientDisplayName(clientId: string): string {
  if (!clientId) return "Cliente";
  return clientId.startsWith("user-") ? "Usuario" : clientId;
}

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString()}`;
}

function formatCreatedDate(createdAt: string): string {
  const date = new Date(createdAt);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;
  return date.toLocaleDateString("es", { day: "numeric", month: "short" });
}

const STATUS_PILL: Record<RequestStatus, { label: string; bgClass: string; textClass: string }> = {
  scheduled: { label: "Programado", bgClass: "bg-zuli-primary-100", textClass: "text-zuli-primary-700" },
  in_progress: { label: "En curso", bgClass: "bg-amber-100", textClass: "text-amber-800" },
  in_review: { label: "En revisión", bgClass: "bg-purple-100", textClass: "text-purple-700" },
  completed: { label: "Completado", bgClass: "bg-green-100", textClass: "text-green-800" },
  cancelled: { label: "Cancelado", bgClass: "bg-zuli-neutral-100", textClass: "text-zuli-neutral-700" },
  disputed: { label: "Disputado", bgClass: "bg-red-100", textClass: "text-red-800" },
};

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------

function ServiceCard({
  request,
  onPress,
}: {
  request: Request;
  onPress: () => void;
}) {
  const pill = STATUS_PILL[request.status];
  const clientName = getClientDisplayName(request.clientId);

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center bg-white rounded-xl border border-zuli-border px-4 py-3 mb-3"
    >
      <View className="flex-1 min-w-0">
        <Text className="text-base font-medium text-zuli-text-primary" numberOfLines={1}>
          {clientName}
        </Text>
        <View className="flex-row items-center flex-wrap gap-2 mt-1">
          <View className={`rounded-full px-2 py-0.5 ${pill.bgClass}`}>
            <Text className={`text-xs font-medium ${pill.textClass}`}>
              {pill.label}
            </Text>
          </View>
          <Text className="text-sm font-semibold text-zuli-text-primary">
            {formatCurrency(request.amount)}
          </Text>
        </View>
        <Text className="text-xs text-zuli-text-muted mt-0.5">
          {formatCreatedDate(request.createdAt)}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function ServicesListScreen() {
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<SegmentTab>("Programados");

  const currentUserId = useChatStore((s) => s.currentUserId);
  const requestsRecord = useRequestsStore((s) => s.requests);

  const requests = useMemo(
    () =>
      Object.values(requestsRecord).filter(
        (r) => r.providerId === currentUserId || r.clientId === currentUserId
      ),
    [requestsRecord, currentUserId]
  );

  const segmentStatuses = useMemo(
    () => getStatusesForSegment(selectedTab),
    [selectedTab]
  );

  const filteredRequests = useMemo(
    () => requests.filter((r) => segmentStatuses.includes(r.status)),
    [requests, segmentStatuses]
  );

  const handlePress = (requestId: string) => {
    router.push(`/provider/service/${requestId}` as Parameters<typeof router.push>[0]);
  };

  return (
    <SafeAreaView className="flex-1 bg-zuli-neutral-50" edges={["top", "bottom"]}>
      <View className="px-4 pt-4 pb-3 bg-white border-b border-zuli-border">
        <Text className="text-xl font-bold text-zuli-text-primary">
          Mis servicios
        </Text>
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
                  className={`text-xs font-medium ${
                    isActive ? "text-zuli-text-primary" : "text-zuli-text-muted"
                  }`}
                  numberOfLines={1}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="flex-1 px-4 pt-4">
        {filteredRequests.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <Text className="text-sm text-zuli-text-muted text-center">
              No tienes servicios en esta categoría
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredRequests}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ServiceCard
                request={item}
                onPress={() => handlePress(item.id)}
              />
            )}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
