import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { useAuthStore } from "@/src/store/authStore";
import type { User } from "@/src/store/authStore";
import SplashScreen from "@/src/features/splash/SplashScreen";

const SPLASH_DURATION = 3000;

/** In dev, use a minimal provider user so scanning the Expo QR opens at provider home. */
const DEV_PROVIDER_USER: User = {
  id: "dev-provider",
  email: "dev@zuli.test",
  role: "provider",
  providerProfileStatus: "active",
};

export default function Index() {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), SPLASH_DURATION);
    return () => clearTimeout(timer);
  }, []);

  // Development: when scanning Expo QR with no session, set dev provider user so we land on provider home
  useEffect(() => {
    if (__DEV__ && isHydrated && splashDone && !user) {
      setUser(DEV_PROVIDER_USER);
    }
  }, [__DEV__, isHydrated, splashDone, user, setUser]);

  if (!isHydrated || !splashDone) {
    return <SplashScreen />;
  }

  // After dev user is set, next render will have user and hit isProviderWithAccess below
  if (__DEV__ && !user) {
    return <SplashScreen />;
  }

  const isProviderWithAccess =
    user?.role === "provider" &&
    (user?.providerProfileStatus === "active" ||
      user?.providerProfileStatus === "pending_validation" ||
      !user?.providerProfileStatus);

  if (isProviderWithAccess) {
    return <Redirect href="/(provider)/(tabs)/home" />;
  }

  return <Redirect href="/provider-onboarding/services" />;
}
