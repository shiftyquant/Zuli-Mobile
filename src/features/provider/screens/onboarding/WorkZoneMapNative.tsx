import { View } from "react-native";
import MapView, { Marker, Circle } from "react-native-maps";

type WorkZoneMapNativeProps = {
  latitude: number;
  longitude: number;
  radiusKm: number;
  method: "current" | "manual";
  onMarkerDragEnd: (e: {
    nativeEvent: { coordinate: { latitude: number; longitude: number } };
  }) => void;
};

const deltaForRadius = (km: number) => (km >= 10 ? 0.1 : km >= 5 ? 0.05 : 0.02);

export default function WorkZoneMapNative({
  latitude,
  longitude,
  radiusKm,
  method,
  onMarkerDragEnd,
}: WorkZoneMapNativeProps) {
  const delta = deltaForRadius(radiusKm);

  return (
    <View className="flex-1 h-full rounded-xl overflow-hidden">
      <MapView
        style={{ width: "100%", height: "100%", borderRadius: 12 }}
        initialRegion={{
          latitude,
          longitude,
          latitudeDelta: delta,
          longitudeDelta: delta,
        }}
        mapType="standard"
        scrollEnabled={method === "manual"}
        zoomEnabled
        pitchEnabled={false}
        rotateEnabled={false}
        toolbarEnabled={false}
        mapPadding={{ top: 0, right: 0, bottom: 0, left: 0 }}
      >
        <Marker
          coordinate={{ latitude, longitude }}
          draggable={method === "manual"}
          onDragEnd={onMarkerDragEnd}
          pinColor="#dc2626"
        />
        <Circle
          center={{ latitude, longitude }}
          radius={radiusKm * 1000}
          strokeColor="rgba(59, 130, 246, 0.8)"
          fillColor="rgba(59, 130, 246, 0.15)"
          strokeWidth={2}
        />
      </MapView>
    </View>
  );
}
