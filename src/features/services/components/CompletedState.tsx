import { View, Text, Pressable } from "react-native";
import { ServiceRequest } from "../types";

type Props = {
  request: ServiceRequest;
  onConfirm: () => void;
  onDispute: () => void;
};

export default function CompletedState({
  request,
  onConfirm,
  onDispute,
}: Props) {
  return (
    <View className="bg-white rounded-2xl shadow-sm p-4 gap-4">
      <Text className="text-base text-zuli-text-primary">
        El servicio fue marcado como completado.
      </Text>
      <View className="gap-3">
        <Pressable
          onPress={onConfirm}
          className="bg-blue-500 rounded-lg h-12 items-center justify-center"
        >
          <Text className="text-base font-semibold text-white">
            Confirmar servicio
          </Text>
        </Pressable>
        <Pressable
          onPress={onDispute}
          className="bg-red-100 rounded-lg h-12 items-center justify-center border border-red-200"
        >
          <Text className="text-base font-semibold text-red-600">
            Reportar problema
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
