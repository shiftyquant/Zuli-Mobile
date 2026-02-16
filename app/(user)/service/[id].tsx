import { useLocalSearchParams } from "expo-router";
import { View, Text } from "react-native";
import ServiceDetailScreen from "@/src/features/services/screens/ServiceDetailScreen";

export default function ServiceDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  if (!id) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>ID no válido</Text>
      </View>
    );
  }

  return <ServiceDetailScreen requestId={id} />;
}
