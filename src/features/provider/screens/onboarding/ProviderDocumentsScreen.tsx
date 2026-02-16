import React, { useCallback } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon, IconButton, TouchableRipple } from "react-native-paper";
import {
  useProviderOnboardingStore,
  type DocumentType,
} from "@/src/store/providerOnboardingStore";

const DOCUMENT_OPTIONS: { type: DocumentType; label: string }[] = [
  { type: "cedula", label: "Cédula de ciudadanía" },
  { type: "extranjeria", label: "Extranjería" },
  { type: "permiso", label: "Permiso temporal de permanencia" },
];

type DocumentOptionCardProps = {
  label: string;
  onPress: () => void;
};

function DocumentOptionCard({ label, onPress }: DocumentOptionCardProps) {
  return (
    <TouchableRipple onPress={onPress} className="rounded-xl overflow-hidden mb-3">
      <View className="flex-row items-center justify-between bg-white border border-zuli-border rounded-xl px-4 py-4">
        <Text className="text-base font-medium text-zuli-text-primary flex-1">
          {label}
        </Text>
        <Icon source="chevron-right" size={24} color="#6b7280" />
      </View>
    </TouchableRipple>
  );
}

export default function ProviderDocumentsScreen() {
  const router = useRouter();
  const setDocumentType = useProviderOnboardingStore((s) => s.setDocumentType);

  const handleSelectDocument = useCallback(
    (type: DocumentType) => {
      setDocumentType(type);
      router.push({
        pathname: "/provider-onboarding/document-upload/capture",
        params: { type },
      } as Parameters<typeof router.push>[0]);
    },
    [setDocumentType, router]
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      <View className="flex-1 px-5 pt-1.5">
        <IconButton
          icon="arrow-left"
          size={24}
          onPress={() => router.back()}
          iconColor="#111827"
          className="-ml-2 -mt-2"
        />
        <Text className="text-2xl font-bold text-zuli-text-primary mt-2 mb-2">
          Documentos
        </Text>
        <Text className="text-sm text-zuli-text-muted mb-6">
          Para tu seguridad y la de los usuarios, necesitamos validar tu identidad
        </Text>

        <View className="mt-2">
          {DOCUMENT_OPTIONS.map((option) => (
            <DocumentOptionCard
              key={option.type}
              label={option.label}
              onPress={() => handleSelectDocument(option.type)}
            />
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
