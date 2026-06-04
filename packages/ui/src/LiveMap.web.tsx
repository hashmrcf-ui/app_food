import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, radius, spacing, fontSize } from "./theme";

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

// نسخة احتياطية للويب — react-native-maps لا يعمل على الويب.
// تعرض النقاط على شبكة إحداثيات مبسّطة (للمعاينة فقط).
export function LiveMap({ markers, height = 260 }: LiveMapProps) {
  const lats = markers.map((m) => m.lat);
  const lngs = markers.map((m) => m.lng);
  const minLat = Math.min(...lats),
    maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs),
    maxLng = Math.max(...lngs);
  const norm = (v: number, min: number, max: number) =>
    max === min ? 0.5 : (v - min) / (max - min);

  return (
    <View style={[styles.box, { height }]}>
      <Text style={styles.note}>🗺️ معاينة ويب — الخريطة الحقيقية تظهر على الجوال</Text>
      {markers.map((m) => (
        <View
          key={m.id}
          style={[
            styles.pin,
            {
              left: `${10 + norm(m.lng, minLng, maxLng) * 78}%`,
              top: `${15 + (1 - norm(m.lat, minLat, maxLat)) * 65}%`,
              backgroundColor: m.color ?? colors.primary,
            },
          ]}
        >
          <Text style={styles.pinLabel}>{m.label ?? "📍"}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: "100%",
    borderRadius: radius.lg,
    backgroundColor: "#E8F0F0",
    borderWidth: 1,
    borderColor: colors.border,
    position: "relative",
    overflow: "hidden",
  },
  note: {
    position: "absolute",
    top: spacing.sm,
    alignSelf: "center",
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  pin: {
    position: "absolute",
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  pinLabel: { color: colors.textInverse, fontSize: fontSize.xs, fontWeight: "700" },
});
