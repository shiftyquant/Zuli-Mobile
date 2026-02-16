import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, Image, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { IconButton, Button } from "react-native-paper";
import { useProviderOnboardingStore } from "@/src/store/providerOnboardingStore";

const CIRCLE_SIZE = 280;

const CAMERA_PERMISSION_DENIED_MESSAGE =
  "No se pudo acceder a la cámara.";

const TITLE = "Reconocimiento facial";

const SUBTITLE =
  "Busca un lugar bien iluminado y centra tu rostro dentro del óvalo";

type PermissionState = "loading" | "granted" | "denied";

function usePermissionState(): [PermissionState, () => Promise<void>] {
  const [permission, requestPermission] = useCameraPermissions();
  const [state, setState] = useState<PermissionState>("loading");

  useEffect(() => {
    if (permission === null) {
      setState("loading");
      return;
    }
    setState(permission.granted ? "granted" : "denied");
  }, [permission]);

  const request = useCallback(async () => {
    const result = await requestPermission();
    setState(result.granted ? "granted" : "denied");
  }, [requestPermission]);

  return [state, request];
}

export default function ProviderSelfieCaptureScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const setDocumentImage = useProviderOnboardingStore((s) => s.setDocumentImage);
  const { width: windowWidth } = useWindowDimensions();

  const [permissionState, requestPermission] = usePermissionState();
  const [cameraReady, setCameraReady] = useState(false);
  const [capturedPhotoUri, setCapturedPhotoUri] = useState<string | null>(null);
  const [cameraKey, setCameraKey] = useState(0);

  const showPreview = capturedPhotoUri !== null;

  useEffect(() => {
    if (permissionState === "loading") {
      requestPermission();
    }
  }, [permissionState, requestPermission]);

  const handleTakePhoto = useCallback(async () => {
    if (!cameraRef.current || !cameraReady) return;
    try {
      const photo = await cameraRef.current.takePictureAsync();
      if (photo?.uri) {
        setCapturedPhotoUri(photo.uri);
      }
    } catch {
      // Structured for future: face check, liveness, compression, upload
    }
  }, [cameraReady]);

  const handleContinue = useCallback(() => {
    if (!capturedPhotoUri) return;
    setDocumentImage("selfie", capturedPhotoUri);
    router.push(
      "/provider-onboarding/document-upload/submit" as Parameters<
        typeof router.push
      >[0]
    );
  }, [capturedPhotoUri, setDocumentImage, router]);

  const handleRetake = useCallback(() => {
    setCapturedPhotoUri(null);
    setCameraReady(false);
    setCameraKey((k) => k + 1);
  }, []);

  const canCapture = permissionState === "granted" && cameraReady && !showPreview;
  const showDeniedFallback = permissionState === "denied";
  const showCamera = permissionState === "granted" && !showPreview;

  const circleSize = Math.min(CIRCLE_SIZE, windowWidth - 40);
  const ovalWidth = circleSize * 0.75;
  const ovalHeight = circleSize * 0.5;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      <View className="flex-1 px-5 pt-1.5">
        <IconButton
          icon="arrow-left"
          size={24}
          onPress={() => router.back()}
          iconColor="#111827"
          className="-ml-2 -mt-2"
        />

        <View className="flex-1 items-center mt-2 py-6 min-h-0">
          <View
            className="overflow-hidden rounded-full border border-zuli-neutral-300 bg-zuli-neutral-700"
            style={{ width: circleSize, height: circleSize }}
          >
            {showPreview && (
              <Image
                source={{ uri: capturedPhotoUri! }}
                className="absolute inset-0 rounded-full"
                resizeMode="cover"
                style={{ width: circleSize, height: circleSize }}
              />
            )}

            {showCamera && (
              <>
                <CameraView
                  key={`selfie-camera-${cameraKey}`}
                  ref={cameraRef}
                  facing="front"
                  onCameraReady={() => setCameraReady(true)}
                  style={{ width: circleSize, height: circleSize }}
                />
                <View
                  className="absolute inset-0 bg-black/40"
                  style={{ width: circleSize, height: circleSize }}
                  pointerEvents="none"
                />
                <View
                  className="absolute border-2 border-white/90 rounded-full"
                  style={{
                    width: ovalWidth,
                    height: ovalHeight,
                    left: (circleSize - ovalWidth) / 2,
                    top: (circleSize - ovalHeight) / 2,
                  }}
                  pointerEvents="none"
                />
              </>
            )}

            {showDeniedFallback && (
              <View
                className="absolute inset-0 items-center justify-center p-4 bg-zuli-neutral-700"
                style={{ width: circleSize, height: circleSize }}
              >
                <Text className="text-sm text-white text-center">
                  {CAMERA_PERMISSION_DENIED_MESSAGE}
                </Text>
              </View>
            )}

            {permissionState === "loading" && (
              <View
                className="absolute inset-0 items-center justify-center p-4 bg-zuli-neutral-700"
                style={{ width: circleSize, height: circleSize }}
              >
                <Text className="text-sm text-white text-center">
                  Solicitando acceso a la cámara...
                </Text>
              </View>
            )}
          </View>

          <Text className="text-xl font-bold text-zuli-text-primary mt-6 mb-2 text-center">
            {TITLE}
          </Text>
          <Text className="text-sm text-zuli-text-muted text-center max-w-[320px]">
            {SUBTITLE}
          </Text>
        </View>

        <View className="py-6 gap-3">
          {showPreview ? (
            <>
              <Button
                mode="contained"
                onPress={handleContinue}
                className="rounded-xl py-1.5 w-full bg-zuli-primary-500"
                labelStyle={{ fontSize: 16, fontWeight: "600" }}
              >
                Continuar
              </Button>
              <Button
                mode="outlined"
                onPress={handleRetake}
                className="rounded-xl py-1.5 w-full border-zuli-primary-500"
                labelStyle={{ fontSize: 16, fontWeight: "600" }}
                textColor="#3b82f6"
              >
                Tomar de nuevo
              </Button>
            </>
          ) : (
            <Button
              mode="contained"
              onPress={handleTakePhoto}
              disabled={!canCapture}
              className="rounded-xl py-1.5 w-full bg-zuli-primary-500"
              labelStyle={{ fontSize: 16, fontWeight: "600" }}
            >
              Tomar foto
            </Button>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
