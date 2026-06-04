import React from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from "react-native-maps";
import { colors, radius } from "./theme";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label?: string;
  color?: string;
}

export interface LiveMapProps {
  markers: MapMarker[];
  showRoute?: boolean;
  height?: number;
}

// خريطة حقيقية (iOS/Android) عبر react-native-maps
export function LiveMap({ markers, showRoute, height = 260 }: LiveMapProps) {
  if (!markers.length) return <View style={[styles.box, { height }]} />;

  // مركز الخريطة = متوسط النقاط
  const lat = markers.reduce((s, m) => s + m.lat, 0) / markers.length;
  const lng = markers.reduce((s, m) => s + m.lng, 0) / markers.length;

  return (
    <View style={[styles.box, { height }]}>
      <MapView
        provider={PROVIDER_DEFAULT}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        region={{
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {markers.map((m) => (
          <Marker
            key={m.id}
            coordinate={{ latitude: m.lat, longitude: m.lng }}
            title={m.label}
            pinColor={m.color ?? colors.primary}
          />
        ))}
        {showRoute && markers.length >= 2 && (
          <Polyline
            coordinates={markers.map((m) => ({ latitude: m.lat, longitude: m.lng }))}
            strokeColor={colors.primary}
            strokeWidth={4}
          />
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: "100%",
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.surface,
  },
});
