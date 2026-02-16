import { View, Text } from "react-native";
import { ServiceRequest } from "../types";

type Props = {
  status: ServiceRequest["status"];
};

const STATUS_CONFIG: Record<
  ServiceRequest["status"],
  { label: string; bgClass: string; textClass: string }
> = {
  pending: { label: "Pendiente", bgClass: "bg-yellow-100", textClass: "text-yellow-700" },
  negotiating: { label: "En negociación", bgClass: "bg-purple-100", textClass: "text-purple-700" },
  accepted: { label: "Aceptado", bgClass: "bg-blue-100", textClass: "text-blue-700" },
  in_progress: { label: "En progreso", bgClass: "bg-indigo-100", textClass: "text-indigo-700" },
  completed: { label: "Completado", bgClass: "bg-green-100", textClass: "text-green-700" },
  validated: { label: "Validado", bgClass: "bg-emerald-100", textClass: "text-emerald-700" },
  disputed: { label: "En revisión", bgClass: "bg-red-100", textClass: "text-red-700" },
  cancelled: { label: "Cancelado", bgClass: "bg-gray-200", textClass: "text-gray-600" },
};

export default function ServiceStatusBadge({ status }: Props) {
  const config =
    STATUS_CONFIG[status] ?? {
      label: "Desconocido",
      bgClass: "bg-gray-200",
      textClass: "text-gray-600",
    };

  return (
    <View className={`self-start px-3 py-1 rounded-full ${config.bgClass}`}>
      <Text className={`text-sm font-medium ${config.textClass}`}>
        {config.label}
      </Text>
    </View>
  );
}
