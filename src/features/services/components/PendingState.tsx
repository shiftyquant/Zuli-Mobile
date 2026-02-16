import { View, Text, Pressable } from "react-native";
import { ServiceRequest } from "../types";

type Props = {
  request: ServiceRequest;
};

export default function PendingState({ request }: Props) {
  return (
    <View className="bg-white rounded-2xl shadow-sm p-4 gap-4">
      <Text className="text-base text-zuli-text-primary">
        Tu solicitud fue enviada al prestador.
      </Text>
      <Text className="text-sm text-gray-500">Esperando respuesta.</Text>
      <Pressable className="bg-gray-300 rounded-lg h-12 items-center justify-center">
        <Text className="text-base font-semibold text-zuli-text-primary">
          Cancelar solicitud
        </Text>
      </Pressable>
    </View>
  );
}
