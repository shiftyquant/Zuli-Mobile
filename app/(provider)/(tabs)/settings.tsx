import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProviderSettingsRoute() {
  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      <View className="flex-1 px-5 pt-8">
        <Text className="text-xl font-bold text-zuli-text-primary">
          Settings
        </Text>
        <Text className="text-sm text-zuli-text-muted mt-2">
          Pantalla en desarrollo.
        </Text>
      </View>
    </SafeAreaView>
  );
}
