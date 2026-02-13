import { Dimensions, Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const ILLUSTRATION_WIDTH = width * 0.88;
const ILLUSTRATION_HEIGHT = width * 0.38;

export default function OnboardingSlide2() {
  return (
    <SafeAreaView className="flex-1 bg-zuli-app">
      <View className="flex-1 items-center justify-center px-8">
        <View className="items-center justify-center mb-2">
          <Image
            source={require("@/assets/images/onboarding-slide-2.png")}
            style={{ width: ILLUSTRATION_WIDTH, height: ILLUSTRATION_HEIGHT }}
            resizeMode="contain"
          />
        </View>

        <Text className="text-[26px] font-bold text-zuli-text-primary text-center leading-[34px] mb-3">
          Servicios confiables{"\n"}en un solo lugar
        </Text>

        <Text className="text-[15px] font-normal text-zuli-text-muted text-center leading-[22px] mb-7">
          Todos los prestadores pasan por un proceso de verificación.{"\n"}Elige
          según calificaciones, experiencia y reputación.
        </Text>

        <View className="flex-row gap-2">
          <View className="w-2 h-2 rounded-full bg-zuli-neutral-200" />
          <View className="w-2 h-2 rounded-full bg-zuli-primary-500" />
        </View>
      </View>

      <View className="px-8 pb-4 gap-4">
        <Pressable className="bg-zuli-primary-500 rounded-[14px] py-4 items-center justify-center">
          <Text className="text-[17px] font-semibold text-white">Continuar</Text>
        </Pressable>

        <Text className="text-xs text-zuli-neutral-500 text-center leading-[18px]">
          Al unirte a nuestra aplicación, aceptas nuestros{" "}
          <Text className="text-zuli-primary-500 underline">Términos de Uso</Text>
          {" y "}
          <Text className="text-zuli-primary-500 underline">Política de privacidad</Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}
