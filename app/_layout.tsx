import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { enableScreens } from "react-native-screens";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PaperProvider } from "react-native-paper";
import { useAuthStore } from "@/src/store/authStore";
import SplashScreen from "@/src/features/splash/SplashScreen";

enableScreens();

const paperTheme = {
  colors: {
    primary: "#6366f1",
    primaryContainer: "#e0e7ff",
    secondary: "#4f46e5",
    surface: "#ffffff",
    surfaceVariant: "#f3f4f6",
    outline: "#e5e7eb",
    outlineVariant: "#d1d5db",
    error: "#dc2626",
    onPrimary: "#ffffff",
    onSurface: "#111827",
    onSurfaceVariant: "#6b7280",
    onError: "#ffffff",
  },
};

export default function RootLayout() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider theme={paperTheme}>
        <Stack screenOptions={{ headerShown: false }} />
        {!isHydrated && <SplashScreen />}
        <StatusBar style="auto" />
      </PaperProvider>
    </GestureHandlerRootView>
  );
}

