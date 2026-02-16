import React from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";

type WorkZoneMapWebViewProps = {
  latitude: number;
  longitude: number;
  radiusKm: number;
};

function getMapHtml(lat: number, lng: number, radiusKm: number): string {
  const radiusM = radiusKm * 1000;
  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
  <style>
    * { margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; }
    #map { border-radius: 12px; }
  </style>
</head>
<body>
  <div id="map"><\/div>
  <script>
    var map = L.map('map', { zoomControl: true }).setView([${lat}, ${lng}], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    L.marker([${lat}, ${lng}]).addTo(map);
    L.circle([${lat}, ${lng}], {
      radius: ${radiusM},
      color: '#3b82f6',
      fillColor: '#3b82f6',
      fillOpacity: 0.15,
      weight: 2
    }).addTo(map);
  <\/script>
</body>
</html>
  `.trim();
}

export default function WorkZoneMapWebView({
  latitude,
  longitude,
  radiusKm,
}: WorkZoneMapWebViewProps) {
  const html = getMapHtml(latitude, longitude, radiusKm);
  return (
    <View className="h-[260px] w-full rounded-xl overflow-hidden bg-zuli-neutral-100">
      <WebView
        source={{ html }}
        style={{ width: "100%", height: 260, borderRadius: 12 }}
        originWhitelist={["*"]}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
      />
    </View>
  );
}
