import { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { ServiceRequest } from "../types";
import AcceptedState from "../components/AcceptedState";
import CancelledState from "../components/CancelledState";
import CompletedState from "../components/CompletedState";
import DisputedState from "../components/DisputedState";
import InProgressState from "../components/InProgressState";
import PendingState from "../components/PendingState";
import ServiceStatusBadge from "../components/ServiceStatusBadge";
import ServiceTimeline from "../components/ServiceTimeline";
import { servicesApi } from "../servicesApi";

type Props = {
  requestId: string;
};

export default function ServiceDetailScreen({ requestId }: Props) {
  const router = useRouter();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    servicesApi.getRequestById(requestId).then((found) => {
      setRequest(found ?? null);
      setLoading(false);
    });
  }, [requestId]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-zuli-app" edges={["top", "bottom"]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      </SafeAreaView>
    );
  }

  if (!request) {
    return (
      <SafeAreaView className="flex-1 bg-zuli-app" edges={["top", "bottom"]}>
        <View className="flex-1 items-center justify-center p-4">
          <Text className="text-base text-gray-500">No se encontró la solicitud</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleConfirm = async () => {
    if (!request) return;
    const updated = await servicesApi.confirmRequest(request.id);
    if (updated) setRequest(updated);
  };

  const handleDispute = async () => {
    if (!request) return;
    const updated = await servicesApi.disputeRequest(request.id);
    if (updated) setRequest(updated);
  };

  const statusSection = (() => {
    switch (request.status) {
      case "pending":
        return <PendingState request={request} />;
      case "accepted":
        return <AcceptedState request={request} />;
      case "in_progress":
        return <InProgressState request={request} />;
      case "completed":
        return (
          <CompletedState
            request={request}
            onConfirm={handleConfirm}
            onDispute={handleDispute}
          />
        );
      case "validated":
        return (
          <View className="bg-white rounded-2xl shadow-sm p-4 gap-4">
            <Text className="text-base text-zuli-text-primary">
              Servicio validado correctamente.
            </Text>
          </View>
        );
      case "disputed":
        return <DisputedState request={request} />;
      case "cancelled":
        return <CancelledState request={request} />;
      default:
        return null;
    }
  })();

  return (
    <SafeAreaView className="flex-1 bg-zuli-app" edges={["top", "bottom"]}>
      <View className="flex-row items-center px-4 py-3 bg-gray-100">
        <Pressable onPress={() => router.back()} hitSlop={8} className="pr-2">
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </Pressable>
        <Text className="text-xl font-bold text-zuli-text-primary flex-1 ml-2">
          Detalle del servicio
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white rounded-2xl shadow-sm p-4 gap-4">
          <View>
            <Text className="text-sm font-medium text-zuli-text-primary mb-2">
              Estado
            </Text>
            <ServiceStatusBadge status={request.status} />
            {request.payoutStatus != null && (
              <Text className="text-xs text-gray-500 mt-2">
                {request.payoutStatus === "locked"
                  ? "Pago protegido"
                  : request.payoutStatus === "released"
                    ? "Pago liberado"
                    : "Pago reembolsado"}
              </Text>
            )}
          </View>

          <View>
            <Text className="text-sm font-medium text-zuli-text-primary mb-2">
              Descripción
            </Text>
            <Text className="text-base text-zuli-text-secondary">
              {request.description}
            </Text>
          </View>

          {request.isUrgent && (
            <View className="flex-row items-center">
              <Ionicons name="flash" size={20} color="#3b82f6" />
              <Text className="text-base font-medium text-zuli-text-primary ml-2">
                Urgente
              </Text>
            </View>
          )}

          <View>
            <Text className="text-sm font-medium text-zuli-text-primary mb-2">
              Ubicación
            </Text>
            <Text className="text-xs text-gray-500">{request.location.city}</Text>
            <Text className="text-base text-zuli-text-primary mt-0.5">
              {request.location.address}
            </Text>
          </View>

          {request.scheduledAt && (
            <View>
              <Text className="text-sm font-medium text-zuli-text-primary mb-2">
                Horario
              </Text>
              <Text className="text-base text-zuli-text-secondary">
                {request.scheduledAt}
              </Text>
            </View>
          )}
        </View>

        <ServiceTimeline status={request.status} />

        {statusSection !== null && (
          <View className="mt-4">{statusSection}</View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
