import { Stack, Redirect } from "expo-router";
import { useAuthStore } from "@/src/store/authStore";

export default function ProviderLayout() {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return <Redirect href="/(public)/onboarding" />;
  }

  if (user.role !== "provider") {
    return <Redirect href="/(user)/(tabs)/home" />;
  }

  const canAccessProvider =
    user.providerProfileStatus === "active" ||
    user.providerProfileStatus === "pending_validation" ||
    !user.providerProfileStatus;

  if (!canAccessProvider) {
    return <Redirect href="/(auth)/provider-onboarding" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
