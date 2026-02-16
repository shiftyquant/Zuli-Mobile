import { useEffect, useState } from "react";
import { View, Text, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ServiceRequest } from "@/src/features/services/types";
import { financeApi } from "../financeApi";
import type { WalletSummary, WalletTransaction } from "../financeApi";
import ServiceStatusBadge from "@/src/features/services/components/ServiceStatusBadge";

function formatPayoutLabel(
  status: NonNullable<ServiceRequest["payoutStatus"]>
): string {
  switch (status) {
    case "locked":
      return "Pago protegido";
    case "released":
      return "Pago liberado";
    case "refunded":
      return "Pago reembolsado";
    default:
      return "";
  }
}

function RequestCard({ item }: { item: WalletTransaction }) {
  return (
    <View className="bg-white rounded-2xl p-4 shadow-sm mb-3">
      <Text className="text-base font-medium text-zuli-text-primary">
        {item.description}
      </Text>
      <View className="mt-2">
        <ServiceStatusBadge status={item.status} />
      </View>
      {item.payoutStatus != null && (
        <Text className="text-xs text-gray-500 mt-2">
          {formatPayoutLabel(item.payoutStatus)}
        </Text>
      )}
    </View>
  );
}

export default function UserWalletScreen() {
  const insets = useSafeAreaInsets();
  const [summary, setSummary] = useState<WalletSummary | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);

  useEffect(() => {
    financeApi.getUserWalletSummary().then(setSummary);
    financeApi.getUserTransactions().then(setTransactions);
  }, []);

  const listHeader = (
    <>
      <View className="mb-4">
        <View className="bg-white rounded-2xl p-4 shadow-sm mb-3">
          <Text className="text-sm font-medium text-zuli-text-primary mb-1">
            Pago protegido
          </Text>
          <Text className="text-lg font-semibold text-zuli-text-primary">
            ${(summary?.locked ?? 0).toLocaleString()}
          </Text>
        </View>
        <View className="bg-white rounded-2xl p-4 shadow-sm mb-3">
          <Text className="text-sm font-medium text-zuli-text-primary mb-1">
            Pago liberado
          </Text>
          <Text className="text-lg font-semibold text-zuli-text-primary">
            ${(summary?.released ?? 0).toLocaleString()}
          </Text>
        </View>
        <View className="bg-white rounded-2xl p-4 shadow-sm mb-3">
          <Text className="text-sm font-medium text-zuli-text-primary mb-1">
            Pago reembolsado
          </Text>
          <Text className="text-lg font-semibold text-zuli-text-primary">
            ${(summary?.refunded ?? 0).toLocaleString()}
          </Text>
        </View>
      </View>
      <Text className="text-sm font-medium text-zuli-text-primary mb-2">
        Historial
      </Text>
    </>
  );

  return (
    <View className="bg-zuli-app flex-1">
      <View
        className="p-4"
        style={{ paddingTop: insets.top + 8 }}
      >
        <Text className="text-xl font-semibold text-zuli-text-primary">
          Mi Wallet
        </Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        renderItem={({ item }) => <RequestCard item={item} />}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 32,
        }}
      />
    </View>
  );
}
