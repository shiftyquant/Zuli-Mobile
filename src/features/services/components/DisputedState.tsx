import { View, Text } from "react-native";
import { ServiceRequest } from "../types";

type Props = {
  request: ServiceRequest;
};

export default function DisputedState({ request }: Props) {
  return (
    <View className="bg-white rounded-2xl shadow-sm p-4 gap-4">
      <Text className="text-base text-zuli-text-primary">
        Este servicio está en revisión.
      </Text>
      <Text className="text-sm text-gray-500">
        Te notificaremos cuando haya una decisión.
      </Text>
    </View>
  );
}
