import React, { useCallback, useEffect, useState, lazy, Suspense } from "react";
import { View, Text, Pressable, ScrollView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import * as Location from "expo-location";
import { IconButton, RadioButton, Chip, Button } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import {
  useProviderOnboardingStore,
  getWorkZoneDraft,
  type WorkZoneMethod,
} from "@/src/store/providerOnboardingStore";
import { Colors } from "@/src/core/theme/colors";

const ZULI_PRIMARY = Colors.primary500;

const WorkZoneMapLazy = lazy(
  () => import("./WorkZoneMapNative").then((m) => ({ default: m.default }))
);

const WorkZoneMapWebView = React.lazy(() =>
  import("./WorkZoneMapWebView").then((m) => ({ default: m.default }))
);

const isExpoGo = Constants.appOwnership === "expo";

type MapFallbackProps = { message: string };
class MapErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError = () => ({ hasError: true });
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function MapPlaceholder({ message }: MapFallbackProps) {
  return (
    <View className="h-[260px] rounded-xl border border-zuli-border bg-zuli-neutral-100 items-center justify-center">
      <Text className="text-sm text-zuli-text-muted text-center px-4">{message}</Text>
    </View>
  );
}

const BOGOTA_LAT = 4.711;
const BOGOTA_LNG = -74.072;

const RADIUS_OPTIONS = [1, 3, 5, 10, 20] as const;

const DEFAULT_DELTA = 0.05;

// ---------------------------------------------------------------------------
// LocationMethodSelector
// ---------------------------------------------------------------------------

type LocationMethodSelectorProps = {
  value: WorkZoneMethod;
  onValueChange: (method: WorkZoneMethod) => void;
  geoError: string | null;
  onRetry?: () => void;
};

function LocationMethodSelector({
  value,
  onValueChange,
  geoError,
  onRetry,
}: LocationMethodSelectorProps) {
  return (
    <View className="gap-2 mb-6">
      <RadioButton.Group onValueChange={(v) => onValueChange(v as WorkZoneMethod)} value={value}>
        <Pressable
          onPress={() => onValueChange("current")}
          className={`flex-row items-center rounded-xl border-2 px-4 py-3 mb-2 ${
            value === "current"
              ? "border-zuli-primary-500 bg-zuli-primary-50"
              : "border-zuli-border bg-white"
          }`}
        >
          <Ionicons
            name="location"
            size={20}
            color={value === "current" ? ZULI_PRIMARY : "#6b7280"}
          />
          <RadioButton value="current" color={ZULI_PRIMARY} />
          <Text
            className="flex-1 ml-2 text-base font-medium text-zuli-text-primary"
            numberOfLines={1}
          >
            Usar mi ubicación actual
          </Text>
          {value === "current" && (
            <Ionicons name="checkmark-circle" size={24} color={ZULI_PRIMARY} />
          )}
        </Pressable>

        <Pressable
          onPress={() => onValueChange("manual")}
          className={`flex-row items-center rounded-xl border-2 px-4 py-3 ${
            value === "manual"
              ? "border-zuli-primary-500 bg-zuli-primary-50"
              : "border-zuli-border bg-white"
          }`}
        >
          <Ionicons
            name="location"
            size={20}
            color={value === "manual" ? ZULI_PRIMARY : "#6b7280"}
          />
          <RadioButton value="manual" color={ZULI_PRIMARY} />
          <Text
            className="flex-1 ml-2 text-base font-medium text-zuli-text-primary"
            numberOfLines={1}
          >
            Elegir manualmente
          </Text>
          {value === "manual" && (
            <Ionicons name="checkmark-circle" size={24} color={ZULI_PRIMARY} />
          )}
        </Pressable>
      </RadioButton.Group>

      {geoError ? (
        <View className="mt-1">
          <Text className="text-xs text-zuli-text-muted">{geoError}</Text>
          {onRetry ? (
            <Pressable onPress={onRetry} className="mt-1">
              <Text className="text-sm font-medium text-zuli-primary-500">Reintentar</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// RadiusSelector
// ---------------------------------------------------------------------------

type RadiusSelectorProps = {
  value: number;
  onSelect: (km: number) => void;
};

function RadiusSelector({ value, onSelect }: RadiusSelectorProps) {
  return (
    <View className="mb-4">
      <Text className="text-base font-semibold text-zuli-text-primary mb-2">
        Radio de trabajo
      </Text>
      <View className="flex-row flex-wrap gap-2 mb-2">
        {RADIUS_OPTIONS.map((km) => (
          <Chip
            key={km}
            selected={value === km}
            onPress={() => onSelect(km)}
            mode={value === km ? "flat" : "outlined"}
            selectedColor={ZULI_PRIMARY}
            showSelectedCheck={false}
            style={value === km ? { backgroundColor: ZULI_PRIMARY } : undefined}
            className={`h-9 justify-center rounded-full ${
              value === km
                ? "bg-zuli-primary-500"
                : "border border-zuli-neutral-200 bg-white"
            }`}
            textStyle={value === km ? { color: "#fff", fontWeight: "600" } : { color: "#111827", fontWeight: "500" }}
          >
            {km} km
          </Chip>
        ))}
      </View>
      <Text className="text-xs text-zuli-text-muted">
        Zuli mostrará solicitudes dentro de este rango
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// ProviderWorkZoneScreen
// ---------------------------------------------------------------------------

export default function ProviderWorkZoneScreen() {
  const router = useRouter();
  const draft = getWorkZoneDraft();
  const setWorkZone = useProviderOnboardingStore((s) => s.setWorkZone);
  const updateRadius = useProviderOnboardingStore((s) => s.updateRadius);
  const updateCoordinates = useProviderOnboardingStore((s) => s.updateCoordinates);

  const [method, setMethod] = useState<WorkZoneMethod>(draft.method);
  const [latitude, setLatitude] = useState(draft.latitude);
  const [longitude, setLongitude] = useState(draft.longitude);
  const [radiusKm, setRadiusKm] = useState(draft.radiusKm);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);

  const requestCurrentLocation = useCallback(async () => {
    setGeoLoading(true);
    setGeoError(null);
    const fallbackToBogota = (message: string) => {
      setGeoError(message);
      setLatitude(BOGOTA_LAT);
      setLongitude(BOGOTA_LNG);
      setWorkZone({
        method: "current",
        latitude: BOGOTA_LAT,
        longitude: BOGOTA_LNG,
        radiusKm,
      });
    };
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        setGeoLoading(false);
        setGeoError("Activa la ubicación del dispositivo en Ajustes para usar tu posición actual.");
        return;
      }
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setGeoLoading(false);
        fallbackToBogota("Permite el acceso a la ubicación para ver tu zona en el mapa.");
        return;
      }
      const accuracy = Platform.OS === "android" ? Location.Accuracy.Balanced : Location.Accuracy.Balanced;
      let position = await Location.getLastKnownPositionAsync({ maxAge: 60000 });
      if (!position) {
        position = await Location.getCurrentPositionAsync({ accuracy });
      }
      const { latitude: lat, longitude: lng } = position.coords;
      setLatitude(lat);
      setLongitude(lng);
      setGeoError(null);
      setWorkZone({ method: "current", latitude: lat, longitude: lng, radiusKm });
    } catch {
      fallbackToBogota("No pudimos obtener tu ubicación. Revisa que la ubicación esté activa e inténtalo de nuevo.");
    } finally {
      setGeoLoading(false);
    }
  }, [radiusKm, setWorkZone]);

  useEffect(() => {
    if (method === "current") {
      requestCurrentLocation();
    } else {
      setGeoLoading(false);
      setGeoError(null);
      setWorkZone({
        method: "manual",
        latitude,
        longitude,
        radiusKm,
      });
    }
  }, [method]);

  const handleMethodChange = useCallback(
    (newMethod: WorkZoneMethod) => {
      setMethod(newMethod);
      if (newMethod === "manual") {
        setWorkZone({
          method: "manual",
          latitude,
          longitude,
          radiusKm,
        });
      }
    },
    [latitude, longitude, radiusKm, setWorkZone]
  );

  const handleRadiusSelect = useCallback(
    (km: number) => {
      setRadiusKm(km);
      updateRadius(km);
    },
    [updateRadius]
  );

  const handleMarkerDragEnd = useCallback(
    (e: { nativeEvent: { coordinate: { latitude: number; longitude: number } } }) => {
      const { latitude: lat, longitude: lng } = e.nativeEvent.coordinate;
      setLatitude(lat);
      setLongitude(lng);
      updateCoordinates(lat, lng);
    },
    [updateCoordinates]
  );

  const handleContinue = useCallback(() => {
    setWorkZone({ method, latitude, longitude, radiusKm });
    router.push("/provider-onboarding/documents" as Parameters<typeof router.push>[0]);
  }, [method, latitude, longitude, radiusKm, setWorkZone, router]);

  return (
    <SafeAreaView className="flex-1 bg-zuli-app" edges={["top", "bottom"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-4"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-1.5">
          <IconButton
            icon="arrow-left"
            size={24}
            onPress={() => router.back()}
            iconColor="#111827"
            className="-ml-2 -mt-2"
          />
          <Text className="text-2xl font-bold text-zuli-text-primary mt-2 mb-2">
            Zona de trabajo
          </Text>
          <Text className="text-sm text-zuli-text-muted mb-4">
            Define dónde puedes ofrecer tus servicios
          </Text>

          <LocationMethodSelector
            value={method}
            onValueChange={handleMethodChange}
            geoError={geoError}
            onRetry={method === "current" ? requestCurrentLocation : undefined}
          />

          <RadiusSelector value={radiusKm} onSelect={handleRadiusSelect} />
        </View>

        <View className="px-5 pb-4 h-[260px]">
          {geoLoading ? (
            <View className="h-[260px] rounded-xl border border-zuli-border bg-zuli-neutral-100 items-center justify-center">
              <Text className="text-sm text-zuli-text-muted">Obteniendo ubicación...</Text>
            </View>
          ) : isExpoGo ? (
            <Suspense
              fallback={
                <View className="h-[260px] rounded-xl border border-zuli-border bg-zuli-neutral-100 items-center justify-center">
                  <Text className="text-sm text-zuli-text-muted">Cargando mapa...</Text>
                </View>
              }
            >
              <WorkZoneMapWebView
                latitude={latitude}
                longitude={longitude}
                radiusKm={radiusKm}
              />
            </Suspense>
          ) : (
            <MapErrorBoundary
              fallback={
                <MapPlaceholder message="No se pudo cargar el mapa. Usa un development build para ver el mapa." />
              }
            >
              <Suspense
                fallback={
                  <View className="h-[260px] rounded-xl border border-zuli-border bg-zuli-neutral-100 items-center justify-center">
                    <Text className="text-sm text-zuli-text-muted">Cargando mapa...</Text>
                  </View>
                }
              >
                <WorkZoneMapLazy
                  latitude={latitude}
                  longitude={longitude}
                  radiusKm={radiusKm}
                  method={method}
                  onMarkerDragEnd={handleMarkerDragEnd}
                />
              </Suspense>
            </MapErrorBoundary>
          )}
        </View>
      </ScrollView>

      <View className="px-5 pt-4 pb-6 bg-zuli-app">
        <Button
          mode="contained"
          onPress={handleContinue}
          style={{ backgroundColor: ZULI_PRIMARY }}
          className="rounded-xl py-1.5 bg-zuli-primary-500"
          labelStyle={{ fontSize: 16, fontWeight: "600" }}
        >
          Continuar
        </Button>
        <View className="w-full items-center mt-3">
          <Text className="text-xs text-zuli-text-muted">Paso 3 de 5</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

