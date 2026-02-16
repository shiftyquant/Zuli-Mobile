import { View, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { IconButton } from "react-native-paper";

export default function ProviderOnboardingDocumentUploadRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string }>();
  const documentType = params.type ?? "unknown";

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      <View className="px-5 pt-1.5">
        <IconButton
          icon="arrow-left"
          size={24}
          onPress={() => router.back()}
          iconColor="#111827"
          className="-ml-2 -mt-2"
        />
        <Text className="text-2xl font-bold text-zuli-text-primary mt-2 mb-2">
          Subir documento
        </Text>
        <Text className="text-sm text-zuli-text-muted">
          Tipo: {documentType}. (Pantalla de subida en desarrollo.)
        </Text>
      </View>
    </SafeAreaView>
  );
}
