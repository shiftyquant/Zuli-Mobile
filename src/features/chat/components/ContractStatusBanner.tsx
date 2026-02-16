import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Button } from "react-native-paper";
import { useChatStore } from "@/src/store/chatStore";
import type { ContractState } from "@/src/store/chatStore";
import {
  startService as startServiceApi,
  finishService as finishServiceApi,
  confirmService as confirmServiceApi,
} from "@/src/features/chat/api/chatApi";

type BannerConfig = {
  label: string;
  color: string;
  bgColor?: string;
};

function getBannerConfig(state: ContractState): BannerConfig {
  switch (state) {
    case "negotiating":
      return { label: "Negociando", color: "#3b82f6" };
    case "accepted":
      return {
        label: "Servicio aceptado",
        color: "#16a34a",
        bgColor: "#dcfce7",
      };
    case "in_progress":
      return {
        label: "Servicio en curso",
        color: "#ea580c",
        bgColor: "#ffedd5",
      };
    case "validation":
      return {
        label: "En validación",
        color: "#9333ea",
        bgColor: "#f3e8ff",
      };
    case "completed":
      return { label: "Servicio completado", color: "#16a34a" };
    case "disputed":
      return { label: "En disputa", color: "#dc2626" };
    case "cancelled":
      return { label: "Cancelado", color: "#6b7280" };
    default:
      return { label: "", color: "#6b7280" };
  }
}

export default function ContractStatusBanner() {
  const activeChatId = useChatStore((s) => s.activeChatId);
  const chats = useChatStore((s) => s.chats);
  const currentUserRole = useChatStore((s) => s.currentUserRole);
  const startService = useChatStore((s) => s.startService);
  const finishService = useChatStore((s) => s.finishService);
  const confirmService = useChatStore((s) => s.confirmService);

  const chat = activeChatId != null ? chats[activeChatId] : undefined;
  const contractState = chat?.contractState;

  if (contractState == null) {
    return null;
  }

  const { label, color, bgColor } = getBannerConfig(contractState);

  if (label === "") {
    return null;
  }

  const onStartService = () => {
    if (!activeChatId) return;
    startService(activeChatId);
    (async () => {
      try {
        await startServiceApi(activeChatId);
      } catch {
        // TODO: rollback or show toast
      }
    })();
  };

  const onFinishService = () => {
    if (!activeChatId) return;
    finishService(activeChatId);
    (async () => {
      try {
        await finishServiceApi(activeChatId);
      } catch {
        // TODO: rollback or show toast
      }
    })();
  };

  const onConfirmService = () => {
    if (!activeChatId) return;
    confirmService(activeChatId);
    (async () => {
      try {
        await confirmServiceApi(activeChatId);
      } catch {
        // TODO: rollback or show toast
      }
    })();
  };

  const isNegotiating = contractState === "negotiating";
  const showSubtleBanner =
    contractState === "accepted" ||
    contractState === "in_progress" ||
    contractState === "validation";

  return (
    <View
      style={[
        styles.wrapper,
        showSubtleBanner && bgColor ? { backgroundColor: bgColor } : undefined,
      ]}
    >
      <View style={styles.container}>
        <Text
          style={[
            styles.label,
            { color },
            isNegotiating ? styles.labelCentered : undefined,
          ]}
        >
          {label}
        </Text>

        {contractState === "accepted" && (
          <Button
            mode="contained"
            onPress={onStartService}
            compact
            style={styles.actionButton}
          >
            Iniciar servicio
          </Button>
        )}

        {contractState === "in_progress" && (
          <Button
            mode="contained"
            onPress={onFinishService}
            compact
            style={styles.actionButton}
          >
            Finalizar servicio
          </Button>
        )}

        {contractState === "validation" && currentUserRole === "user" && (
          <Button
            mode="contained"
            onPress={onConfirmService}
            compact
            style={styles.actionButton}
          >
            Confirmar servicio
          </Button>
        )}

        {contractState === "validation" && currentUserRole === "provider" && (
          <Text style={styles.validationHint}>
            Esperando confirmación del cliente
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  container: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
  },
  labelCentered: {
    textAlign: "center",
    width: "100%",
  },
  actionButton: {
    marginTop: 8,
  },
  validationHint: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 4,
  },
});
