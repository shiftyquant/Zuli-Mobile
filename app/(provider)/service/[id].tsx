import { useLocalSearchParams } from "expo-router";
import { View, Text } from "react-native";
import ProviderServiceDetailScreen from "@/src/features/provider/screens/ProviderServiceDetailScreen";

export default function ProviderServiceDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  if (!id) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>ID no válido</Text>
      </View>
    );
  }

  return <ProviderServiceDetailScreen requestId={id} />;
}
