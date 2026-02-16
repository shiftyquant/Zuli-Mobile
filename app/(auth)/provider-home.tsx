import { Redirect } from "expo-router";
import { useAuthStore } from "@/src/store/authStore";
import ProviderHomeScreen from "@/src/features/provider/screens/ProviderHomeScreen";

export default function ProviderHomeRoute() {
  const user = useAuthStore((s) => s.user);

  if (user?.role === "provider" && user?.providerProfileStatus === "active") {
    return <Redirect href="/(provider)/(tabs)/home" />;
  }

  return <ProviderHomeScreen />;
}
