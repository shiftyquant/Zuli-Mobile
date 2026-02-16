import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "@/src/store/authStore";

const INTERESTS = [
  "Limpieza",
  "Electricidad",
  "Reparación de techos",
  "Botador de basura pro",
  "Plomería",
  "Cerrajería",
  "Jardinería",
  "Reparación de electrodomésticos",
  "Pintura",
  "Mudanzas",
  "Cuidado de mascotas",
  "Instalaciones",
  "Técnico en fotocopiadoras",
  "Técnico en computadores",
];

export default function InterestsScreen() {
  const router = useRouter();
  const completeUserOnboarding = useAuthStore((s) => s.completeUserOnboarding);
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (label: string) => {
    setSelected((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const goToUserHome = () => {
    completeUserOnboarding();
    router.replace("/home");
  };

  const handleContinue = () => {
    goToUserHome();
  };

  const handleSkip = () => {
    goToUserHome();
  };

  return (
    <SafeAreaView
      className="min-h-full max-w-[390px] w-full self-center bg-zuli-app"
      edges={["top", "bottom"]}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 32, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-2xl font-bold text-zuli-text-primary text-center mb-2">
          Elige tus intereses
        </Text>
        <Text className="text-sm text-zuli-text-muted text-center mb-6">
          Recibe mejores sugerencias de servicios
        </Text>

        <View className="flex-row flex-wrap gap-2">
          {INTERESTS.map((label) => {
            const isSelected = selected.includes(label);
            return (
              <Pressable
                key={label}
                onPress={() => toggle(label)}
                className={`px-4 py-2.5 rounded-full ${
                  isSelected
                    ? "bg-zuli-primary-50 border-2 border-zuli-primary-500"
                    : "bg-white border border-zuli-neutral-200"
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    isSelected ? "text-zuli-primary-500" : "text-zuli-text-primary"
                  }`}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View className="px-5 pb-6 pt-4 shrink-0 gap-3">
        <Pressable
          className={`w-full bg-zuli-primary-500 rounded-lg h-12 items-center justify-center ${
            selected.length === 0 ? "opacity-50" : ""
          }`}
          onPress={handleContinue}
          disabled={selected.length === 0}
        >
          <Text className="text-base font-medium text-white">Continuar</Text>
        </Pressable>
        <Pressable
          className="w-full py-2 items-center justify-center"
          onPress={handleSkip}
        >
          <Text className="text-sm font-normal text-zuli-text-primary">
            Saltar
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
