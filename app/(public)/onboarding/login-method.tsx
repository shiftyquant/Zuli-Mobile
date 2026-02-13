import { Dimensions, Image, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");
const ILLUSTRATION_WIDTH = width * 0.88;
const ILLUSTRATION_HEIGHT = height * 0.4;

export default function LoginMethodScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-zuli-app">
      <View className="flex-1 items-center justify-center px-8">
        <View className="items-center justify-center mb-6">
          <Image
            source={require("@/assets/images/onboarding-ant.png")}
            style={{ width: ILLUSTRATION_WIDTH, height: ILLUSTRATION_HEIGHT }}
            resizeMode="contain"
          />
        </View>

        <View className="w-[90%] items-center">
          <Text className="text-2xl font-bold text-zuli-text-primary text-center leading-8">
            Encuentra prestadores confiables
          </Text>
          <Text className="text-2xl font-bold text-zuli-text-primary text-center leading-8 mt-1">
            con pagos protegidos
          </Text>
        </View>
      </View>

      <View className="px-8 pb-4 gap-4">
        <Pressable
          className="w-full bg-zuli-primary-500 rounded-[14px] py-4 items-center justify-center"
          onPress={() => router.push("/onboarding/phone")}
        >
          <Text className="text-base font-semibold text-white">
            Continuar con el teléfono
          </Text>
        </Pressable>

        <Pressable
          className="w-full flex-row items-center justify-center gap-2.5 bg-white rounded-[14px] py-4 border border-zuli-border"
          onPress={() => router.push("/onboarding/google")}
        >
          <Ionicons name="logo-google" size={20} color="#374151" />
          <Text className="text-base font-semibold text-zuli-text-primary">
            Continuar con Google
          </Text>
        </Pressable>

        <Text className="text-[13px] text-zuli-neutral-500 text-center leading-[18px]">
          Te enviaremos un código para verificar tu número
        </Text>
      </View>
    </SafeAreaView>
  );
}
