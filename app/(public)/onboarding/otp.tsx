import { useCallback, useRef, useState } from "react";
import {
  NativeSyntheticEvent,
  Pressable,
  Text,
  TextInput,
  TextInputKeyPressEventData,
  View,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { apiClient } from "@/src/api/client";
import { useAuthStore } from "@/src/store/authStore";
import type { ProviderProfileStatus } from "@/src/features/auth/contracts";

const OTP_LENGTH = 6;

/** Backend verify response (snake_case). */
interface OtpVerifyResponse {
  access_token: string;
  refresh_token: string;
  is_new_user: boolean;
  user: {
    id: number;
    phone: string | null;
    email: string | null;
    provider: "phone" | "email";
    role: string;
  };
}

function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return phone;
  const code = digits.slice(0, -10) || "";
  const national = digits.slice(-10);
  return `+${code} ${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`;
}

export default function OnboardingOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string }>();
  const phone = params.phone ?? "";
  const setAuth = useAuthStore((s) => s.setAuth);

  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const displayPhone = phone ? formatPhoneDisplay(phone) : "+57 XXX XXX XXXX";
  const isComplete = otp.length === OTP_LENGTH;

  const handleChange = useCallback(
    (index: number, value: string) => {
      const digits = value.replace(/\D/g, "");
      if (digits.length > 1) {
        const part = digits.slice(0, OTP_LENGTH).split("");
        const newOtp = Array.from({ length: OTP_LENGTH }, (_, i) => part[i] ?? "").join("");
        setOtp(newOtp);
        const next = Math.min(part.length, OTP_LENGTH) - 1;
        inputRefs.current[next]?.focus();
        return;
      }
      const digit = digits.slice(-1);
      const newOtp = (otp.slice(0, index) + digit + otp.slice(index + 1)).slice(0, OTP_LENGTH);
      setOtp(newOtp);
      if (digit && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otp]
  );

  const handleKeyPress = useCallback(
    (index: number, e: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
      if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
        const newOtp = otp.slice(0, index - 1) + otp.slice(index);
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      }
    },
    [otp]
  );

  const handleContinue = useCallback(async () => {
    if (!isComplete) return;
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const { data } = await apiClient.post<OtpVerifyResponse>("/auth/otp/verify", {
        identifier: phone,
        provider: "phone",
        otp,
      });
      const mappedUser = {
        id: String(data.user.id),
        email: data.user.email ?? "",
        role: data.user.role as "user" | "provider",
        providerProfileStatus: "none" as ProviderProfileStatus,
      };
      await setAuth({
        user: mappedUser,
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
      });
      if (data.is_new_user) {
        router.replace("/role-selection");
      } else {
        router.replace("/home");
      }
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 400 || status === 401) {
        setErrorMessage("Código inválido");
      } else {
        setErrorMessage("Error de conexión. Intenta de nuevo.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [isComplete, phone, otp, setAuth, router]);

  return (
    <SafeAreaView className="flex-1 bg-zuli-app" edges={["top", "bottom"]}>
      <View className="flex-1 max-w-[390px] self-center w-full">
        <View className="flex-1 pt-4 px-5">
          <Pressable className="self-start mb-3" onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </Pressable>

          <Text className="text-2xl font-bold text-zuli-text-primary mb-2">
            Introduce el código
          </Text>
          <Text className="text-sm text-zuli-text-muted mb-8 leading-5">
            Te enviamos un código al número {displayPhone}
          </Text>

          <View className="flex-row justify-center gap-3 mb-6">
            {Array.from({ length: OTP_LENGTH }).map((_, i) => (
              <TextInput
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                className="w-14 h-12 rounded-full border border-zuli-border bg-zuli-neutral-100 text-center text-lg font-semibold text-zuli-text-primary"
                value={otp[i] ?? ""}
                onChangeText={(v) => handleChange(i, v)}
                onKeyPress={(e) => handleKeyPress(i, e)}
                keyboardType="number-pad"
                maxLength={i === 0 ? 4 : 1}
                selectTextOnFocus
                editable={!isLoading}
              />
            ))}
          </View>
          {errorMessage ? (
            <Text className="text-sm text-red-600 text-center mb-2">{errorMessage}</Text>
          ) : null}

          <Pressable className="self-center" onPress={() => {}} disabled={isLoading}>
            <Text className="text-sm text-zuli-text-muted">Reenviar código</Text>
          </Pressable>
        </View>

        <View className="pt-4 pb-6 px-5">
          <Pressable
            className={`w-full h-12 bg-zuli-primary-500 rounded-lg items-center justify-center ${!isComplete || isLoading ? "opacity-50" : ""}`}
            onPress={handleContinue}
            disabled={!isComplete || isLoading}
          >
            <Text className="text-base font-medium text-white">
              {isLoading ? "Verificando..." : "Continuar"}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
