import { useLocalSearchParams } from "expo-router";
import { View, Text } from "react-native";
import ProviderChatDetailScreen from "../../../src/features/chat/screens/ProviderChatDetailScreen";

export default function ProviderChatDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  if (!id) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>ID no válido</Text>
      </View>
    );
  }

  return <ProviderChatDetailScreen chatId={id} />;
}
