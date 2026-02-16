import { View, Text } from "react-native";
import { ServiceRequest } from "../types";

type Props = {
  status: ServiceRequest["status"];
};

const steps: ServiceRequest["status"][] = [
  "pending",
  "accepted",
  "in_progress",
  "completed",
];

const STEP_LABELS: Record<(typeof steps)[number], string> = {
  pending: "Pendiente",
  accepted: "Aceptado",
  in_progress: "En progreso",
  completed: "Completado",
};

export default function ServiceTimeline({ status }: Props) {
  const normalizedStatus =
    status === "validated" ? "completed" : status;
  const currentIndex = steps.indexOf(normalizedStatus);
  if (currentIndex === -1) {
    return null;
  }

  return (
    <View className="bg-white rounded-2xl p-4 shadow-sm mt-4">
      <Text className="text-sm font-medium text-zuli-text-primary mb-4">
        Progreso del servicio
      </Text>
      <View className="flex-row justify-between items-center">
        {steps.map((step, index) => {
          const isActive = index <= currentIndex;
          return (
            <View key={step} className="flex-1 items-center">
              <View
                className={`w-3 h-3 rounded-full mb-2 ${isActive ? "bg-blue-500" : "bg-gray-300"}`}
              />
              <Text
                className={`text-xs font-medium text-center ${isActive ? "text-blue-600" : "text-gray-400"}`}
                numberOfLines={1}
              >
                {STEP_LABELS[step]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
