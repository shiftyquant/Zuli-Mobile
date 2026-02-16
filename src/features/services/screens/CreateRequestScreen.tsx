import { useState } from "react";
import {
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { servicesApi } from "../servicesApi";
import { ServiceRequestDraft } from "../types";

export default function CreateRequestScreen() {
  const router = useRouter();
  const [problemDescription, setProblemDescription] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);
  const [approximateTime, setApproximateTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      const draft: ServiceRequestDraft = {
        providerId: "mock-provider-id",
        description: problemDescription,
        imageUris: [],
        isUrgent,
        location: {
          city: "Bucaramanga",
          address: "Calle 63 # 14-22",
        },
        scheduledAt: approximateTime.trim() || undefined,
      };
      const newRequest = await servicesApi.createRequest(draft);
      router.push({
        pathname: "/(user)/service/[id]",
        params: { id: newRequest.id },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-zuli-app" edges={["top", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-gray-100">
        <Pressable onPress={() => router.back()} hitSlop={8} className="pr-2">
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </Pressable>
        <Text className="text-xl font-bold text-zuli-text-primary flex-1 ml-2">
          Solicitud de servicio
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Main White Card */}
        <View className="bg-white rounded-2xl shadow-sm p-4 gap-4">
          {/* Field 1 – Problem Description */}
          <View>
            <Text className="text-sm font-medium text-zuli-text-primary mb-2">
              Describe tu problema
            </Text>
            <TextInput
              className="bg-zuli-neutral-100 rounded-lg border border-zuli-border px-4 py-3 text-base text-zuli-text-primary min-h-[100px]"
              placeholder="Ej. Mi fotocopiadora me envía código de error 4444"
              placeholderTextColor="#6b7280"
              value={problemDescription}
              onChangeText={setProblemDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Field 2 – Image Upload (UI only) */}
          <View>
            <Text className="text-sm font-medium text-zuli-text-primary mb-2">
              Adjunta una imagen (opcional)
            </Text>
            <View className="flex-row items-center bg-zuli-neutral-100 rounded-lg border border-zuli-border px-4 py-3">
              <Ionicons name="image-outline" size={24} color="#6b7280" />
              <Text className="text-base text-zuli-text-muted ml-3 flex-1">
                Adjuntar imagen...
              </Text>
              <View className="w-8 h-8 rounded-full bg-blue-500 items-center justify-center">
                <Text className="text-white text-lg font-medium">+</Text>
              </View>
            </View>
          </View>

          {/* Urgency Section */}
          <View className="flex-row items-center justify-between py-2">
            <View className="flex-1 flex-row items-center">
              <Ionicons name="flash" size={20} color="#3b82f6" />
              <View className="ml-3 flex-1">
                <Text className="text-base font-medium text-zuli-text-primary">
                  ¿Es una urgencia?
                </Text>
                <Text className="text-sm text-gray-500 mt-0.5">
                  Recibe propuestas de prestadores disponibles ahora
                </Text>
              </View>
            </View>
            <Switch
              value={isUrgent}
              onValueChange={setIsUrgent}
              trackColor={{ false: "#e5e7eb", true: "#93c5fd" }}
              thumbColor="#ffffff"
            />
          </View>

          {/* Location Section */}
          <View>
            <Text className="text-sm font-medium text-zuli-text-primary mb-2">
              Ubicación del servicio
            </Text>
            <Text className="text-xs text-gray-500">Bucaramanga</Text>
            <Text className="text-base text-zuli-text-primary mt-0.5">
              Calle 63 # 14-22
            </Text>
            <Pressable className="mt-2 self-start">
              <Text className="text-sm text-blue-500 font-medium">
                Cambiar ubicación
              </Text>
            </Pressable>
          </View>

          {/* Field 3 – Approximate Time */}
          <View>
            <Text className="text-sm font-medium text-zuli-text-primary mb-2">
              Horario aproximado
            </Text>
            <TextInput
              className="bg-zuli-neutral-100 rounded-lg border border-zuli-border px-4 py-3 text-base text-zuli-text-primary h-12"
              placeholder="Ej. A las 8:00 AM"
              placeholderTextColor="#6b7280"
              value={approximateTime}
              onChangeText={setApproximateTime}
            />
          </View>
        </View>

        {/* Primary Button */}
        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          className={`w-full rounded-lg h-12 items-center justify-center mt-6 ${isSubmitting ? "bg-blue-400 opacity-80" : "bg-blue-500"}`}
        >
          <Text className="text-base font-semibold text-white">
            {isSubmitting ? "Enviando..." : "Enviar solicitud"}
          </Text>
        </Pressable>

        {/* Helper text */}
        <Text className="text-xs text-gray-500 text-center mt-3 px-4">
          El prestador recibirá tu solicitud y te enviará una propuesta
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
