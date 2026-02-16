import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "@/src/store/authStore";

export default function UserLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  if (!isHydrated) {
    return null;
  }

  // Testing: skip auth redirect so app can land on user home. Restore when done.
  // if (!isAuthenticated) {
  //   return <Redirect href="/login" />;
  // }

  return <Stack screenOptions={{ headerShown: false }} />;
}
