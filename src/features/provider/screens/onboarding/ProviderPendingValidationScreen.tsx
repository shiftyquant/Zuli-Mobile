import React, { useEffect, useRef } from "react";
import { View, Text, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, Icon } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "@/src/store/authStore";
import type { User } from "@/src/store/authStore";

const TITLE = "Estamos validando tus documentos";

const SUBTITLE =
  "Tu perfil ya está completo. En este momento nuestro equipo está revisando tu información";

const CARD_TITLE = "Este proceso puede durar hasta 12h";

const CARD_TEXT =
  "No te preocupes, suele tardar solo unas horas. Te enviaremos un correo electrónico y un SMS cuando tu perfil esté activo.";

const SIMULATED_APPROVAL_DELAY_MS = 10_000;

// Placeholder for future backend integration.
async function checkProviderStatus(): Promise<"pending" | "approved" | "rejected"> {
  // TODO:
  // Call backend: GET /providers/status
  // If status === "approved" → navigate to home
  // If status === "rejected" → navigate to rejection screen
  return "pending";
}

export default function ProviderPendingValidationScreen() {
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      const currentUser = useAuthStore.getState().user;
      const providerUser: User = currentUser
        ? { ...currentUser, role: "provider", providerProfileStatus: "active" }
        : {
            id: "provider",
            email: "",
            role: "provider",
            providerProfileStatus: "active",
          };
      setUser(providerUser);
      router.replace("/provider-home" as Parameters<typeof router.replace>[0]);
    }, SIMULATED_APPROVAL_DELAY_MS);

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [router, setUser]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-5 pt-8 pb-8">
        {/* Progress: 3 blue check circles connected */}
        <View className="flex-row items-center justify-center gap-2 mb-8">
          <View className="w-8 h-8 rounded-full bg-zuli-primary-500 items-center justify-center">
            <Ionicons name="checkmark" size={18} color="white" />
          </View>
          <View className="w-8 h-0.5 bg-zuli-primary-500" />
          <View className="w-8 h-8 rounded-full bg-zuli-primary-500 items-center justify-center">
            <Ionicons name="checkmark" size={18} color="white" />
          </View>
          <View className="w-8 h-0.5 bg-zuli-primary-500" />
          <View className="w-8 h-8 rounded-full bg-zuli-primary-500 items-center justify-center">
            <Ionicons name="checkmark" size={18} color="white" />
          </View>
        </View>

        <Text className="text-xl font-bold text-zuli-text-primary text-center mb-2">
          {TITLE}
        </Text>
        <Text className="text-sm text-zuli-text-muted text-center mb-6">
          {SUBTITLE}
        </Text>

        {/* Information card */}
        <Card className="rounded-xl border border-zuli-border overflow-hidden bg-zuli-neutral-50">
          <Card.Content className="p-4 flex-row items-start gap-3">
            <View className="w-10 h-10 rounded-full border-2 border-zuli-primary-500 items-center justify-center shrink-0">
              <Icon source="clock-outline" size={22} color="#3b82f6" />
            </View>
            <View className="flex-1 min-w-0">
              <Text className="text-base font-semibold text-zuli-text-primary mb-1">
                {CARD_TITLE}
              </Text>
              <Text className="text-sm text-zuli-text-muted">
                {CARD_TEXT}
              </Text>
            </View>
          </Card.Content>
        </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
