import { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const ILLUSTRATION_WIDTH = width * 0.96;
const ILLUSTRATION_HEIGHT = width * 0.48;

const SLIDES = [
  {
    image: require("@/assets/images/onboarding-ant.png"),
    title: "Servicios confiables\nsin perder tiempo.",
    subtitle:
      "Personas verificadas, acuerdos claros y\npagos protegidos.",
  },
  {
    image: require("@/assets/images/onboarding-slide-2.png"),
    title: "Servicios confiables\nen un solo lugar",
    subtitle:
      "Todos los prestadores pasan por un proceso de verificación.\nElige según calificaciones, experiencia y reputación.",
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  const onContinue = () => {
    if (currentIndex < SLIDES.length - 1) {
      scrollRef.current?.scrollTo({
        x: width * (currentIndex + 1),
        animated: true,
      });
      setCurrentIndex(currentIndex + 1);
    } else {
      router.replace("/onboarding/login-method");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-zuli-app">
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        decelerationRate="fast"
      >
        {SLIDES.map((slide, index) => (
          <View key={index} className="flex-1" style={{ width }}>
            <View className="flex-1 items-center justify-center px-8">
              <View className="items-center justify-center">
                <Image
                  source={slide.image}
                  style={{ width: ILLUSTRATION_WIDTH, height: ILLUSTRATION_HEIGHT }}
                  resizeMode="contain"
                />
              </View>
              <View className="w-[90%] items-center">
                <Text className="text-[26px] font-bold text-zuli-text-primary text-center leading-[34px] mb-3">
                  {slide.title}
                </Text>
                <Text className="text-[15px] font-normal text-zuli-text-muted text-center leading-[22px] mb-7">
                  {slide.subtitle}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <View className="px-8 pb-4 gap-4">
        <View className="flex-row items-center justify-center gap-2">
          {SLIDES.map((_, index) => (
            <View
              key={index}
              className={`w-2 h-2 rounded-full ${
                index === currentIndex ? "bg-zuli-primary-500" : "bg-zuli-neutral-200"
              }`}
            />
          ))}
        </View>

        <Pressable
          className="bg-zuli-primary-500 rounded-[14px] py-4 items-center justify-center"
          onPress={onContinue}
        >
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
