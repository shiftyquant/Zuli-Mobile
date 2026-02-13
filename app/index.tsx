import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { useAuthStore } from "@/src/store/authStore";
import SplashScreen from "@/src/features/splash/SplashScreen";

const SPLASH_DURATION = 3000;

export default function Index() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const user = useAuthStore((s) => s.user);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), SPLASH_DURATION);
    return () => clearTimeout(timer);
  }, []);

  if (!isHydrated || !splashDone) {
    return <SplashScreen />;
  }

  if (isAuthenticated && user?.onboardingCompleted) {
    return <Redirect href="/home" />;
  }

  // Not authenticated OR onboarding not completed → show onboarding
  return <Redirect href="/onboarding" />;
}
