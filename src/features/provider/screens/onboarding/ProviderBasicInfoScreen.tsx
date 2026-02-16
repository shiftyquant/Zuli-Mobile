import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import CountryPicker, {
  CountryCode,
  Country,
  getCallingCode,
} from "react-native-country-picker-modal";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import {
  useProviderOnboardingStore,
  getBasicInfoDraft,
  type DocType,
} from "@/src/store/providerOnboardingStore";

const DOC_TYPES = [
  { value: "C.C" as const, label: "C.C" },
  { value: "PPT" as const, label: "PPT" },
  { value: "C.E" as const, label: "C.E" },
] as const;

const basicInfoSchema = z.object({
  nombre: z.string().min(1),
  docType: z.enum(["C.C", "PPT", "C.E"]),
  docNumber: z.string().min(1),
  birthDate: z.date().optional().refine((d) => d != null),
  phone: z.string().min(8),
});

type BasicInfoForm = z.infer<typeof basicInfoSchema>;

function formatDisplayDate(date: Date | null): string {
  if (!date) return "";
  const d = date.getDate().toString().padStart(2, "0");
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const y = date.getFullYear();
  return `${d} / ${m} / ${y}`;
}

// Reusable InputField – label above, Zuli styling
function InputField({
  label,
  value,
  onChangeText,
  onBlur,
  placeholder,
  keyboardType = "default",
  editable = true,
  error,
}: {
  label: string;
  value: string;
  onChangeText?: (t: string) => void;
  onBlur?: () => void;
  placeholder: string;
  keyboardType?: "default" | "number-pad" | "phone-pad";
  editable?: boolean;
  error?: boolean;
}) {
  return (
    <View>
      <Text className="text-sm font-medium text-zuli-text-primary mb-1.5">
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        placeholder={placeholder}
        placeholderTextColor="#6b7280"
        keyboardType={keyboardType}
        editable={editable}
        className={`rounded-xl border bg-zuli-surface px-4 py-3 text-base text-zuli-text-primary min-h-[48px] ${
          error ? "border-red-600" : "border-zuli-border"
        }`}
      />
    </View>
  );
}

// Document row: small selector (C.C / PPT / C.E) + flex input
function DocumentInput({
  docType,
  docNumber,
  onDocTypeChange,
  onDocNumberChange,
  onDocNumberBlur,
  error,
}: {
  docType: DocType;
  docNumber: string;
  onDocTypeChange: (v: DocType) => void;
  onDocNumberChange: (v: string) => void;
  onDocNumberBlur: () => void;
  error?: boolean;
}) {
  const [pickerVisible, setPickerVisible] = useState(false);

  return (
    <View>
      <Text className="text-sm font-medium text-zuli-text-primary mb-1.5">
        Documento de identidad
      </Text>
      <View className="flex-row gap-2 items-stretch">
        <Pressable
          onPress={() => setPickerVisible(true)}
          className="min-w-[72px] flex-row items-center justify-between rounded-xl border border-zuli-border bg-zuli-surface px-3 py-3 min-h-[48px]"
        >
          <Text className="text-base text-zuli-text-primary">{docType}</Text>
          <Ionicons name="chevron-down" size={18} color="#6b7280" />
        </Pressable>
        <View className="flex-1 min-w-0">
          <TextInput
            value={docNumber}
            onChangeText={onDocNumberChange}
            onBlur={onDocNumberBlur}
            placeholder="1.234.567.890"
            placeholderTextColor="#6b7280"
            keyboardType="number-pad"
            className={`rounded-xl border bg-zuli-surface px-4 py-3 text-base text-zuli-text-primary min-h-[48px] ${
              error ? "border-red-600" : "border-zuli-border"
            }`}
          />
        </View>
      </View>
      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/40 justify-center px-6"
          activeOpacity={1}
          onPress={() => setPickerVisible(false)}
        >
          <View className="bg-zuli-surface rounded-xl overflow-hidden">
            {DOC_TYPES.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                className="px-4 py-3.5 border-b border-zuli-border"
                onPress={() => {
                  onDocTypeChange(opt.value);
                  setPickerVisible(false);
                }}
              >
                <Text
                  className={`text-base text-zuli-text-primary ${
                    docType === opt.value ? "font-semibold" : ""
                  }`}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

export default function ProviderBasicInfoScreen() {
  const router = useRouter();
  const setBasicInfo = useProviderOnboardingStore((s) => s.setBasicInfo);
  const draft = getBasicInfoDraft();

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [countryCode, setCountryCode] = useState<CountryCode>("CO");
  const [callingCode, setCallingCode] = useState("57");
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BasicInfoForm>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      nombre: draft.nombre,
      docType: draft.docType as DocType,
      docNumber: draft.docNumber,
      birthDate: draft.birthDate ?? undefined,
      phone: draft.phone,
    },
  });

  const phoneValue = watch("phone");

  useEffect(() => {
    getCallingCode(countryCode).then(setCallingCode).catch(() => setCallingCode("57"));
  }, [countryCode]);

  const onSubmit = (data: BasicInfoForm) => {
    if (!data.birthDate) return;
    setBasicInfo({
      nombre: data.nombre,
      docType: data.docType,
      docNumber: data.docNumber,
      birthDate: data.birthDate,
      phone: data.phone,
    });
    router.push("/(auth)/provider-onboarding/services");
  };

  const onCountrySelect = (country: Country) => {
    setCountryCode(country.cca2);
    setCallingCode(country.callingCode[0] ?? "57");
    const national = (phoneValue || "").replace(/^\+\d+/, "").replace(/\D/g, "");
    setValue("phone", national ? `+${country.callingCode[0]}${national}` : "");
  };

  return (
    <SafeAreaView className="flex-1 bg-zuli-app" edges={["top", "bottom"]}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        extraScrollHeight={20}
        enableOnAndroid
      >
        <View className="px-5 pt-4">
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            className="self-start p-1 -ml-2 w-10 h-10 justify-center items-center"
            accessibilityLabel="Volver"
          >
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </Pressable>

          <Text className="text-2xl font-bold text-zuli-text-primary mt-4 mb-2">
            Información básica
          </Text>
          <Text className="text-sm text-zuli-text-muted mb-8">
            Necesitamos algunos datos para crear tu perfil como prestador
          </Text>

          <View className="gap-6">
            <View>
              <Controller
                control={control}
                name="nombre"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="Nombre"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Nombre completo"
                    error={!!errors.nombre}
                  />
                )}
              />
              {errors.nombre && (
                <Text className="text-xs text-red-600 mt-1">
                  {errors.nombre.message}
                </Text>
              )}
            </View>

            <Controller
              control={control}
              name="docType"
              render={({ field: { value: docType, onChange: onDocTypeChange } }) => (
                <Controller
                  control={control}
                  name="docNumber"
                  render={({
                    field: {
                      value: docNumber,
                      onChange: onDocNumberChange,
                      onBlur: onDocNumberBlur,
                    },
                  }) => (
                    <DocumentInput
                      docType={docType ?? "C.C"}
                      docNumber={docNumber}
                      onDocTypeChange={onDocTypeChange as (v: DocType) => void}
                      onDocNumberChange={onDocNumberChange}
                      onDocNumberBlur={onDocNumberBlur}
                      error={!!errors.docNumber}
                    />
                  )}
                />
              )}
            />
            {errors.docNumber && (
              <Text className="text-xs text-red-600 mt-1">
                {errors.docNumber.message}
              </Text>
            )}

            <View>
              <Text className="text-sm font-medium text-zuli-text-primary mb-1.5">
                Fecha de nacimiento
              </Text>
              <Controller
                control={control}
                name="birthDate"
                render={({ field: { value, onChange } }) => (
                  <>
                    <Pressable
                      onPress={() => setShowDatePicker(true)}
                      className={`rounded-xl border bg-zuli-surface px-4 py-3 min-h-[48px] justify-center ${
                        errors.birthDate ? "border-red-600" : "border-zuli-border"
                      }`}
                    >
                      <Text
                        className={
                          value
                            ? "text-base text-zuli-text-primary"
                            : "text-base text-zuli-text-muted"
                        }
                      >
                        {value ? formatDisplayDate(value) : "dd / mm / aaaa"}
                      </Text>
                    </Pressable>
                    {showDatePicker && (
                      <DateTimePicker
                        value={value ?? new Date()}
                        mode="date"
                        display={Platform.OS === "ios" ? "spinner" : "default"}
                        maximumDate={new Date()}
                        onChange={(_, selectedDate) => {
                          setShowDatePicker(Platform.OS === "ios");
                          if (selectedDate) onChange(selectedDate);
                        }}
                      />
                    )}
                    {errors.birthDate && (
                      <Text className="text-xs text-red-600 mt-1">
                        {errors.birthDate.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

            <View>
              <Text className="text-sm font-medium text-zuli-text-primary mb-1.5">
                Teléfono
              </Text>
              <Controller
                control={control}
                name="phone"
                render={({ field: { value, onChange } }) => {
                  const digits = (value || "").replace(/\D/g, "");
                  const codeDigits = callingCode.replace(/\D/g, "");
                  const national = digits.startsWith(codeDigits)
                    ? digits.slice(codeDigits.length)
                    : digits;
                  return (
                    <View
                    className={`flex-row items-center rounded-xl border bg-zuli-surface min-h-[48px] overflow-hidden px-3 ${
                      errors.phone ? "border-red-600" : "border-zuli-border"
                    }`}
                  >
                      <CountryPicker
                        countryCode={countryCode}
                        withFilter
                        withCallingCode
                        withCallingCodeButton
                        withFlag
                        withFlagButton
                        withModal
                        visible={countryPickerVisible}
                        onSelect={onCountrySelect}
                        onOpen={() => setCountryPickerVisible(true)}
                        onClose={() => setCountryPickerVisible(false)}
                        containerButtonStyle={{ marginRight: 8 }}
                      />
                      <TextInput
                        value={national}
                        onChangeText={(t) => {
                          const d = t.replace(/\D/g, "");
                          onChange(d ? `+${callingCode}${d}` : "");
                        }}
                        placeholder="123 4567890"
                        placeholderTextColor="#6b7280"
                        keyboardType="phone-pad"
                        className="flex-1 py-3 px-2 text-base text-zuli-text-primary min-w-0"
                      />
                    </View>
                  );
                }}
              />
              {errors.phone && (
                <Text className="text-xs text-red-600 mt-1">
                  {errors.phone.message}
                </Text>
              )}
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>

      <View className="px-5 pt-4 pb-6 bg-zuli-app">
        <Pressable
          onPress={handleSubmit(onSubmit)}
          className="w-full bg-zuli-primary-500 rounded-xl py-4 items-center justify-center"
        >
          <Text className="text-base font-semibold text-white">Continuar</Text>
        </Pressable>
        <View className="w-full items-center mt-3">
          <Text className="text-xs text-zuli-text-muted">Paso 1 de 5</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
