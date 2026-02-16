import { useMemo, useState } from "react";
import {
  FlatList,
  InputAccessoryView,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
} from "libphonenumber-js";
import type { CountryCode } from "libphonenumber-js";
import { apiClient } from "@/src/api/client";

const countries = getCountries();

type CountryEntry = { code: CountryCode; callingCode: string };

const countryList: CountryEntry[] = countries.map((code) => ({
  code,
  callingCode: getCountryCallingCode(code),
}));

function onlyDigits(s: string): string {
  return s.replace(/\D/g, "");
}

function countryCodeToFlag(code: CountryCode): string {
  return code
    .split("")
    .map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join("");
}

function formatNationalDisplay(digits: string): string {
  if (digits.length <= 3) return digits;
  return digits.slice(0, 3) + " " + digits.slice(3);
}

const INPUT_ACCESSORY_ID = "phoneDone";

export default function OnboardingPhoneScreen() {
  const router = useRouter();
  const [countryCode, setCountryCode] = useState<CountryCode>("CO");
  const [nationalNumber, setNationalNumber] = useState("");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const callingCode = useMemo(
    () => getCountryCallingCode(countryCode),
    [countryCode]
  );
  const fullNumber = useMemo(() => {
    const digits = onlyDigits(nationalNumber);
    return digits.length > 0 ? `+${callingCode}${digits}` : "";
  }, [callingCode, nationalNumber]);
  const valid =
    fullNumber.length > 0 && isValidPhoneNumber(fullNumber, countryCode);

  const handleSendCode = async () => {
    if (!valid) return;
    setErrorMessage(null);
    setIsLoading(true);
    try {
      await apiClient.post("/auth/otp/send", {
        identifier: fullNumber,
        provider: "phone",
      });
      router.push({
        pathname: "/onboarding/otp",
        params: { phone: fullNumber },
      });
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 400 || status === 401) {
        setErrorMessage("No se pudo enviar el código. Verifica tu número e intenta de nuevo.");
      } else {
        setErrorMessage("Error de conexión. Intenta de nuevo.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderCountryItem = ({ item }: { item: CountryEntry }) => (
    <Pressable
      className="flex-row items-center py-3 px-3"
      onPress={() => {
        setCountryCode(item.code);
        setPickerVisible(false);
      }}
    >
      <Text className="text-[22px] mr-2.5">{countryCodeToFlag(item.code)}</Text>
      <Text className="text-base text-zuli-text-primary">+{item.callingCode}</Text>
    </Pressable>
  );

  return (
    <SafeAreaView className="flex-1 bg-zuli-app" edges={["top", "bottom"]}>
      {Platform.OS === "ios" && (
        <InputAccessoryView nativeID={INPUT_ACCESSORY_ID}>
          <View className="flex-row justify-end items-center bg-zuli-neutral-100 border-t border-zuli-border px-4 py-3">
            <Pressable
              onPress={() => Keyboard.dismiss()}
              hitSlop={8}
              className="py-2 px-4"
            >
              <Text className="text-base font-semibold text-zuli-primary-500">
                Listo
              </Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      )}
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="flex-1 max-w-[390px] self-center w-full min-h-full">
            <View className="flex-1 pt-4 px-5">
              <Pressable
                className="self-start mb-3"
                onPress={() => router.back()}
                hitSlop={8}
              >
                <Ionicons name="arrow-back" size={24} color="#111827" />
              </Pressable>

              <Text className="text-2xl font-bold text-zuli-text-primary mb-2">
                Introduce tu número de teléfono
              </Text>
              <Text className="text-sm text-zuli-text-muted mb-6">
                Te enviaremos un código para verificar tu número telefónico
              </Text>

              <View
                className={`flex-row items-center h-12 min-h-[48px] bg-white rounded-lg border px-3 overflow-hidden ${
                  inputFocused
                    ? "border-zuli-primary-500 border"
                    : "border-zuli-border"
                }`}
                style={
                  inputFocused
                    ? {
                        shadowColor: "#3b82f6",
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: 0.3,
                        shadowRadius: 2,
                        elevation: 0,
                      }
                    : undefined
                }
              >
                <Pressable
                  className="flex-row items-center pr-2 mr-2 border-r border-zuli-border min-w-[56px]"
                  onPress={() => setPickerVisible(true)}
                >
                  <Text className="text-xl mr-1.5">{countryCodeToFlag(countryCode)}</Text>
                  <Text className="text-base text-zuli-text-primary font-normal">
                    +{callingCode}
                  </Text>
                  <Text className="text-xs text-zuli-text-muted"> ▼</Text>
                </Pressable>
                <TextInput
                  className="flex-1 h-12 text-base text-zuli-text-primary font-normal py-0"
                  placeholder="Número de teléfono"
                  placeholderTextColor="#6b7280"
                  value={nationalNumber}
                  onChangeText={(text) => {
                    const digits = onlyDigits(text);
                    setNationalNumber(formatNationalDisplay(digits));
                  }}
                  onFocus={() => setInputFocused(true)}
                  onBlur={() => setInputFocused(false)}
                  keyboardType="phone-pad"
                  inputAccessoryViewID={Platform.OS === "ios" ? INPUT_ACCESSORY_ID : undefined}
                />
              </View>
              {errorMessage ? (
                <Text className="text-sm text-red-600 mt-2">{errorMessage}</Text>
              ) : null}
            </View>

            <View className="pt-4 pb-6 px-5">
              <Pressable
                className={`w-full h-12 bg-zuli-primary-500 rounded-lg items-center justify-center ${!valid || isLoading ? "opacity-50" : ""}`}
                onPress={() => {
                  Keyboard.dismiss();
                  handleSendCode();
                }}
                disabled={!valid || isLoading}
              >
                <Text className="text-base font-medium text-white">
                  {isLoading ? "Enviando..." : "Enviar código"}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View className="flex-1 justify-end">
          <Pressable
            className="absolute inset-0 bg-black/40"
            onPress={() => setPickerVisible(false)}
          />
          <View className="bg-white rounded-t-2xl max-h-[70%] pb-6">
            <View className="w-10 h-1 rounded-full bg-zuli-neutral-300 self-center mt-3 mb-2" />
            <FlatList
              data={countryList}
              keyExtractor={(item) => item.code}
              renderItem={renderCountryItem}
              className="px-4"
              initialNumToRender={30}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
