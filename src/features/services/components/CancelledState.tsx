import { View, Text } from "react-native";
import { ServiceRequest } from "../types";

type Props = {
  request: ServiceRequest;
};

export default function CancelledState({ request }: Props) {
  return (
    <View className="bg-white rounded-2xl shadow-sm p-4 gap-4">
      <Text className="text-base text-zuli-text-primary">
        Esta solicitud fue cancelada.
      </Text>
    </View>
  );
}
