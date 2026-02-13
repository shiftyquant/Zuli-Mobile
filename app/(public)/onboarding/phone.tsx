import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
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

export default function OnboardingPhoneScreen() {
  const router = useRouter();
  const [countryCode, setCountryCode] = useState<CountryCode>("CO");
  const [nationalNumber, setNationalNumber] = useState("");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);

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

  const handleSendCode = () => {
    if (!valid) return;
    router.push({ pathname: "/onboarding/otp", params: { phone: fullNumber } });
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
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      <View className="flex-1 max-w-[390px] self-center w-full">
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
            />
          </View>
        </View>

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

        <View className="pt-4 pb-6 px-5">
          <Pressable
            className={`w-full h-12 bg-zuli-primary-500 rounded-lg items-center justify-center ${!valid ? "opacity-50" : ""}`}
            onPress={handleSendCode}
            disabled={!valid}
          >
            <Text className="text-base font-medium text-white">
              Enviar código
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
