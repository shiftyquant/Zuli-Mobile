import { Image, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SplashScreen() {
  return (
    <SafeAreaView className="flex-1 bg-zuli-app justify-center items-center">
      <View className="items-center">
        <Text className="text-[42px] font-bold italic text-zuli-text-primary tracking-tight text-center">
          Bienvenido a Zuli
        </Text>
        <Image
          source={require("@/assets/images/zuli-splash-logo.png")}
          className="w-[220px] h-[220px] mt-6"
          resizeMode="contain"
        />
      </View>
    </SafeAreaView>
  );
}
