import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const STEPS = [
  { number: 1, label: "Información básica", active: true },
  { number: 2, label: "Servicios que ofreces", active: false },
  { number: 3, label: "Zona de trabajo", active: false },
  { number: 4, label: "Documentos", active: false },
  { number: 5, label: "Revisión de Zuli", active: false },
] as const;

export default function ProviderOnboardingIntroScreen() {
  const router = useRouter();

  const handleComenzar = () => {
    router.push("/provider-onboarding/basic-info");
  };

  return (
    <SafeAreaView
      className="flex-1 bg-zuli-app"
      edges={["top", "bottom"]}
    >
      <View className="flex-1 px-5 pt-4">
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          className="self-start p-1 -ml-1"
        >
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </Pressable>

        <Text className="text-2xl font-bold text-zuli-text-primary mt-3 mb-2">
          Activa tu perfil de prestador
        </Text>
        <Text className="text-md text-zuli-text-muted mb-8">
          Para comenzar a recibir solicitudes necesitamos validar tu información
        </Text>

        <View accessibilityLabel="Pasos de activación">
          {STEPS.map((step, index) => (
            <View
              key={step.number}
              className={`flex-row items-center gap-3 py-2 ${
                index !== STEPS.length - 1 ? "border-b border-zuli-border" : ""
              } ${step.active ? "" : ""}`}
            >
              <View
                className={`w-8 h-8 rounded-full items-center justify-center ${
                  step.active
                    ? "bg-zuli-primary-500"
                    : "bg-zuli-neutral-200"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    step.active ? "text-white" : "text-zuli-text-muted"
                  }`}
                >
                  {step.number}
                </Text>
              </View>
              <Text
                className={`flex-1 text-base ${
                  step.active
                    ? "font-semibold text-zuli-text-primary"
                    : "font-normal text-zuli-text-muted"
                }`}
              >
                {step.label}
              </Text>
              {step.active && (
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color="#6b7280"
                />
              )}
            </View>
          ))}
        </View>
      </View>

      <View className="px-5 pb-6 pt-4">
        <Pressable
          onPress={handleComenzar}
          className="w-full bg-zuli-primary-500 rounded-lg h-12 items-center justify-center active:opacity-90"
        >
          <Text className="text-base font-medium text-white">
            Comenzar
          </Text>
        </Pressable>
        <View
          className="flex-row justify-center gap-1.5 mt-4"
          accessibilityLabel="Paso 1 de 5"
        >
          {STEPS.map((_, i) => (
            <View
              key={i}
              className={`w-2 h-2 rounded-full ${
                i === 0 ? "bg-zuli-primary-500" : "bg-zuli-neutral-200"
              }`}
            />
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
