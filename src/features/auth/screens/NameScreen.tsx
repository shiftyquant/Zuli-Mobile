import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NameScreen() {
  const router = useRouter();
  const [name, setName] = useState("");

  const trimmed = name.trim();
  const canSubmit = trimmed.length >= 2;

  const handleSubmit = () => {
    if (!canSubmit) return;
    router.push("/interests");
  };

  return (
    <SafeAreaView
      className="min-h-full max-w-[390px] w-full self-center bg-zuli-app"
      edges={["top", "bottom"]}
    >
      <View className="flex-1 px-5 pt-8 flex-col">
        <Text className="text-2xl font-bold text-zuli-text-primary text-center mb-2 mt-3">
          ¡Bienvenido a Zuli!
        </Text>
        <Text className="text-sm text-zuli-text-muted text-center mb-6">
          Por favor preséntate
        </Text>

        <TextInput
          className="w-full rounded-lg border border-zuli-border bg-white h-12 px-4 text-base text-zuli-text-primary"
          placeholder="Primer nombre"
          placeholderTextColor="#6b7280"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          autoComplete="given-name"
        />
      </View>

      <View className="px-5 pb-6 pt-4 shrink-0">
        <Pressable
          className={`w-full bg-zuli-primary-500 rounded-lg h-12 items-center justify-center ${!canSubmit ? "opacity-50" : ""}`}
          onPress={handleSubmit}
          disabled={!canSubmit}
        >
          <Text className="text-base font-medium text-white">Continuar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
