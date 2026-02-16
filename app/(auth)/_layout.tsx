import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "@/src/store/authStore";

export default function AuthLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  if (!isHydrated) {
    return null;
  }

  // Testing: allow role-selection even when authenticated. Restore when done.
  // if (isAuthenticated) {
  //   return <Redirect href="/home" />;
  // }

  return <Stack screenOptions={{ headerShown: false }} />;
}
