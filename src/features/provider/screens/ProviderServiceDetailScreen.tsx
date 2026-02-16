import React from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRequestsStore } from "@/src/store/requestsStore";
import { useChatStore } from "@/src/store/chatStore";
import type { Request, RequestStatus } from "@/src/store/requestsStore";

// ---------------------------------------------------------------------------
// Placeholder
// ---------------------------------------------------------------------------

async function fetchServiceDetail(_requestId: string) {
  // TODO: GET /requests/:id
  return null;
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
  return date.toLocaleDateString("es", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const STATUS_PILL: Record<
  RequestStatus,
  { label: string; bgClass: string; textClass: string }
> = {
  scheduled: {
    label: "Programado",
    bgClass: "bg-zuli-primary-100",
    textClass: "text-zuli-primary-700",
  },
  in_progress: {
    label: "En curso",
    bgClass: "bg-amber-100",
    textClass: "text-amber-800",
  },
  in_review: {
    label: "En revisión",
    bgClass: "bg-purple-100",
    textClass: "text-purple-700",
  },
  completed: {
    label: "Completado",
    bgClass: "bg-green-100",
    textClass: "text-green-800",
  },
  cancelled: {
    label: "Cancelado",
    bgClass: "bg-zuli-neutral-200",
    textClass: "text-zuli-neutral-700",
  },
  disputed: {
    label: "En disputa",
    bgClass: "bg-red-100",
    textClass: "text-red-800",
  },
};

// ---------------------------------------------------------------------------
// Timeline steps
// ---------------------------------------------------------------------------

const TIMELINE_STEPS = [
  { key: "accepted", label: "Servicio aceptado", doneWhen: "scheduled" as RequestStatus },
  { key: "started", label: "Servicio iniciado", doneWhen: "in_progress" as RequestStatus },
  { key: "finished", label: "Servicio finalizado", doneWhen: "in_review" as RequestStatus },
  { key: "confirmed", label: "Confirmación cliente", doneWhen: "completed" as RequestStatus },
];

const STATUS_ORDER: RequestStatus[] = [
  "scheduled",
  "in_progress",
  "in_review",
  "completed",
  "cancelled",
  "disputed",
];

function isStepDone(status: RequestStatus, stepDoneWhen: RequestStatus): boolean {
  const currentIdx = STATUS_ORDER.indexOf(status);
  const requiredIdx = STATUS_ORDER.indexOf(stepDoneWhen);
  if (currentIdx < 0 || requiredIdx < 0) return false;
  return currentIdx >= requiredIdx;
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

type Props = {
  requestId: string;
};

export default function ProviderServiceDetailScreen({ requestId }: Props) {
  const router = useRouter();
  const requests = useRequestsStore((s) => s.requests);
  const startService = useChatStore((s) => s.startService);
  const finishService = useChatStore((s) => s.finishService);

  const request = requests[requestId] ?? null;

  if (!request) {
    return (
      <SafeAreaView className="flex-1 bg-zuli-neutral-50" edges={["top", "bottom"]}>
        <View className="flex-row items-center px-4 py-3 bg-white border-b border-zuli-border">
          <Pressable onPress={() => router.back()} hitSlop={8} className="pr-2">
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </Pressable>
          <Text className="text-lg font-semibold text-zuli-text-primary flex-1 ml-2">
            Detalle del servicio
          </Text>
        </View>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-base text-zuli-text-muted text-center">
            Servicio no encontrado
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const pill = STATUS_PILL[request.status];
  const clientName = getClientDisplayName(request.clientId);

  const handleStartService = () => {
    startService(request.chatId);
  };

  const handleFinishService = () => {
    finishService(request.chatId);
  };

  const renderStatusAction = () => {
    switch (request.status) {
      case "scheduled":
        return (
          <Pressable
            onPress={handleStartService}
            className="w-full bg-zuli-primary-500 rounded-xl py-3 items-center justify-center"
          >
            <Text className="text-base font-semibold text-white">
              Iniciar servicio
            </Text>
          </Pressable>
        );
      case "in_progress":
        return (
          <Pressable
            onPress={handleFinishService}
            className="w-full bg-zuli-primary-500 rounded-xl py-3 items-center justify-center"
          >
            <Text className="text-base font-semibold text-white">
              Finalizar servicio
            </Text>
          </Pressable>
        );
      case "in_review":
        return (
          <Text className="text-sm text-zuli-text-muted text-center py-2">
            Esperando confirmación del cliente
          </Text>
        );
      case "completed":
        return (
          <View className="rounded-xl bg-green-100 py-3 px-4 items-center">
            <Text className="text-base font-semibold text-green-800">
              Servicio completado
            </Text>
          </View>
        );
      case "cancelled":
        return (
          <View className="rounded-xl bg-zuli-neutral-100 py-3 px-4 items-center">
            <Text className="text-base font-semibold text-zuli-neutral-700">
              Servicio cancelado
            </Text>
          </View>
        );
      case "disputed":
        return (
          <View className="rounded-xl bg-red-100 py-3 px-4 items-center">
            <Text className="text-base font-semibold text-red-800">
              En disputa
            </Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-zuli-neutral-50" edges={["top", "bottom"]}>
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-zuli-border">
        <Pressable onPress={() => router.back()} hitSlop={8} className="pr-2">
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </Pressable>
        <Text className="text-lg font-semibold text-zuli-text-primary flex-1 ml-2">
          Detalle del servicio
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header card */}
        <View className="bg-white rounded-xl border border-zuli-border p-4 mb-4">
          <Text className="text-xl font-bold text-zuli-text-primary" numberOfLines={1}>
            {clientName}
          </Text>
          <Text className="text-lg font-semibold text-zuli-primary-600 mt-1">
            {formatCurrency(request.amount)}
          </Text>
          <View className="flex-row items-center flex-wrap gap-2 mt-2">
            <View className={`rounded-full px-3 py-1 ${pill.bgClass}`}>
              <Text className={`text-sm font-medium ${pill.textClass}`}>
                {pill.label}
              </Text>
            </View>
            <Text className="text-sm text-zuli-text-muted">
              {formatCreatedDate(request.createdAt)}
            </Text>
          </View>
        </View>

        {/* Timeline */}
        <View className="bg-white rounded-xl border border-zuli-border p-4 mb-4">
          <Text className="text-sm font-semibold text-zuli-text-primary mb-3">
            Estado del servicio
          </Text>
          {TIMELINE_STEPS.map((step, index) => {
            const done = isStepDone(request.status, step.doneWhen);
            const isLast = index === TIMELINE_STEPS.length - 1;
            return (
              <View key={step.key} className="flex-row">
                <View className="items-center mr-3">
                  <View
                    className={`w-6 h-6 rounded-full items-center justify-center ${
                      done ? "bg-green-500" : "bg-zuli-neutral-200"
                    }`}
                  >
                    {done ? (
                      <Ionicons name="checkmark" size={14} color="#ffffff" />
                    ) : null}
                  </View>
                  {!isLast && (
                    <View
                      className={`w-0.5 ${done ? "bg-green-500" : "bg-zuli-neutral-200"}`}
                      style={{ width: 2, height: 24 }}
                    />
                  )}
                </View>
                <View className="flex-1 pb-1">
                  <Text
                    className={`text-sm ${
                      done ? "font-medium text-zuli-text-primary" : "text-zuli-text-muted"
                    }`}
                  >
                    {step.label}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Action */}
        <View className="bg-white rounded-xl border border-zuli-border p-4">
          <Text className="text-sm font-semibold text-zuli-text-primary mb-3">
            Acciones
          </Text>
          {renderStatusAction()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
