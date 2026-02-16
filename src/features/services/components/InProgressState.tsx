import { View, Text, Pressable } from "react-native";
import { ServiceRequest } from "../types";

type Props = {
  request: ServiceRequest;
};

export default function InProgressState({ request }: Props) {
  return (
    <View className="bg-white rounded-2xl shadow-sm p-4 gap-4">
      <Text className="text-base text-zuli-text-primary">
        El servicio está en progreso.
      </Text>
      <Pressable className="bg-blue-500 rounded-lg h-12 items-center justify-center">
        <Text className="text-base font-semibold text-white">
          Contactar prestador
        </Text>
      </Pressable>
    </View>
  );
}
