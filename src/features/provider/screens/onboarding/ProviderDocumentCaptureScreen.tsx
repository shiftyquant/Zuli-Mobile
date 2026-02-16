import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, Image } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { IconButton, Button } from "react-native-paper";
import { useProviderOnboardingStore } from "@/src/store/providerOnboardingStore";

const CAMERA_CONTAINER_HEIGHT = 320;

const CAMERA_PERMISSION_DENIED_MESSAGE =
  "No se pudo acceder a la cámara. Revisa los permisos.";

const INSTRUCTION_TEXT = "Ubica la tarjeta en el marco verde";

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

export default function ProviderDocumentCaptureScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const setDocumentImage = useProviderOnboardingStore((s) => s.setDocumentImage);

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
      // Structured for future: image compression, upload, retry handling
    }
  }, [cameraReady]);

  const handleContinue = useCallback(() => {
    if (!capturedPhotoUri) return;
    setDocumentImage("front", capturedPhotoUri);
    router.push(
      "/provider-onboarding/document-upload/selfie" as Parameters<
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

        <View className="bg-zuli-neutral-100 rounded-lg px-4 py-3 mt-2 mb-4">
          <Text className="text-sm text-zuli-text-primary text-center">
            {INSTRUCTION_TEXT}
          </Text>
        </View>

        <View
          className="rounded-xl overflow-hidden bg-zuli-neutral-700 relative"
          style={{ height: CAMERA_CONTAINER_HEIGHT }}
        >
          {showPreview && (
            <Image
              source={{ uri: capturedPhotoUri! }}
              className="absolute inset-0 w-full h-full rounded-xl"
              resizeMode="cover"
              style={{ height: CAMERA_CONTAINER_HEIGHT }}
            />
          )}

          {showCamera && (
            <>
              <CameraView
                key={`document-camera-${cameraKey}`}
                ref={cameraRef}
                facing="back"
                onCameraReady={() => setCameraReady(true)}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: CAMERA_CONTAINER_HEIGHT,
                }}
              />
              <View
                className="absolute inset-[10%] border-[3px] border-green-500 rounded-lg"
                pointerEvents="none"
                style={{ height: CAMERA_CONTAINER_HEIGHT * 0.8 }}
              />
            </>
          )}

          {showDeniedFallback && (
            <View className="absolute inset-0 bg-zuli-neutral-700 items-center justify-center p-4">
              <Text className="text-sm text-white text-center">
                {CAMERA_PERMISSION_DENIED_MESSAGE}
              </Text>
            </View>
          )}

          {permissionState === "loading" && (
            <View className="absolute inset-0 bg-zuli-neutral-700 items-center justify-center p-4">
              <Text className="text-sm text-white text-center">
                Solicitando acceso a la cámara...
              </Text>
            </View>
          )}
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
