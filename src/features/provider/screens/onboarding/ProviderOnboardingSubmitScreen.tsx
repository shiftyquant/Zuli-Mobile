import React, { useCallback } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { IconButton, Button, Card } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import { useProviderOnboardingStore } from "@/src/store/providerOnboardingStore";

const TITLE = "Tus documentos se han cargado exitosamente";

const SERVICES_CARD_TITLE =
  "Vas a ofrecer servicios como técnico en computadoras y mantenimiento de impresoras";

const CHANGE_SERVICES_LABEL = "Cambiar servicios ofrecidos";

const DOCUMENT_CARD_TITLE = "Tu documento de identificación";

const FINISH_BUTTON_LABEL = "Terminar registro";

// Placeholder for future backend integration.
async function handleSubmit(): Promise<void> {
  // TODO:
  // 1. Compress images
  // 2. Upload to S3
  // 3. Call backend: POST /providers/onboarding/complete
  // 4. Set provider status = pending_validation
  // 5. Clear onboarding store
  // 6. Navigate
}

function formatServicesSummary(serviceNames: string[]): string {
  if (serviceNames.length === 0) return "Servicios seleccionados";
  if (serviceNames.length === 1) return serviceNames[0];
  const last = serviceNames[serviceNames.length - 1];
  const rest = serviceNames.slice(0, -1);
  return rest.length > 0 ? `${rest.join(", ")} y ${last}` : last;
}

export default function ProviderOnboardingSubmitScreen() {
  const router = useRouter();
  const basicInfo = useProviderOnboardingStore((s) => s.basicInfo);
  const selectedServices = useProviderOnboardingStore((s) => s.selectedServices);
  const documentType = useProviderOnboardingStore((s) => s.documentType);
  const documentImages = useProviderOnboardingStore((s) => s.documentImages);
  const workZone = useProviderOnboardingStore((s) => s.workZone);

  const servicesSummary = formatServicesSummary(
    selectedServices.map((s) => s.name)
  );

  const onFinish = useCallback(async () => {
    await handleSubmit();
    router.replace(
      "/pending-validation" as Parameters<typeof router.replace>[0]
    );
  }, [router]);

  const onChangeServices = useCallback(() => {
    router.push(
      "/provider-onboarding/services" as Parameters<typeof router.push>[0]
    );
  }, [router]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-6"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-5 pt-1.5">
          <IconButton
            icon="arrow-left"
            size={24}
            onPress={() => router.back()}
            iconColor="#111827"
            className="-ml-2 -mt-2"
          />

          {/* Progress: 3 steps, 2 completed */}
          <View className="flex-row items-center justify-center gap-2 mt-2 mb-8">
            <View className="w-8 h-8 rounded-full bg-zuli-primary-500 items-center justify-center">
              <Ionicons name="checkmark" size={18} color="white" />
            </View>
            <View className="w-8 h-0.5 bg-zuli-primary-500" />
            <View className="w-8 h-8 rounded-full bg-zuli-primary-500 items-center justify-center">
              <Ionicons name="checkmark" size={18} color="white" />
            </View>
            <View className="w-8 h-0.5 bg-zuli-neutral-200" />
            <View className="w-8 h-8 rounded-full bg-zuli-neutral-200 items-center justify-center">
              <Text className="text-xs font-semibold text-zuli-text-muted">3</Text>
            </View>
          </View>

          <Text className="text-xl font-bold text-zuli-text-primary mb-6">
            {TITLE}
          </Text>

          {/* Card 1: Services */}
          <Card className="rounded-xl border border-zuli-border bg-white mb-3 overflow-hidden">
            <Card.Content className="flex-row items-start gap-3 p-4">
              <View className="w-10 h-10 rounded-lg bg-zuli-primary-50 items-center justify-center shrink-0">
                <Ionicons name="desktop-outline" size={22} color="#3b82f6" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-sm text-zuli-text-primary">
                  {selectedServices.length > 0 ? servicesSummary : SERVICES_CARD_TITLE}
                </Text>
                <Pressable onPress={onChangeServices} className="mt-1">
                  <Text className="text-sm font-medium text-zuli-primary-500">
                    {CHANGE_SERVICES_LABEL}
                  </Text>
                </Pressable>
              </View>
              <View className="w-6 h-6 rounded-full bg-green-500 items-center justify-center shrink-0 mt-0.5">
                <Ionicons name="checkmark" size={14} color="white" />
              </View>
            </Card.Content>
          </Card>

          {/* Card 2: Document */}
          <Card className="rounded-xl border border-zuli-border bg-white mb-8 overflow-hidden">
            <Card.Content className="flex-row items-center gap-3 p-4">
              <View className="w-10 h-10 rounded-lg bg-zuli-neutral-100 items-center justify-center shrink-0">
                <Ionicons name="document-text-outline" size={22} color="#6b7280" />
              </View>
              <Text className="text-sm text-zuli-text-primary flex-1">
                {DOCUMENT_CARD_TITLE}
              </Text>
              <View className="w-6 h-6 rounded-full bg-green-500 items-center justify-center shrink-0">
                <Ionicons name="checkmark" size={14} color="white" />
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>

      <View className="px-5 pb-6 pt-4 border-t border-zuli-neutral-100 bg-white">
        <Button
          mode="contained"
          onPress={onFinish}
          className="rounded-xl py-1.5 w-full bg-zuli-primary-500"
          labelStyle={{ fontSize: 16, fontWeight: "600" }}
        >
          {FINISH_BUTTON_LABEL}
        </Button>
      </View>
    </SafeAreaView>
  );
}
