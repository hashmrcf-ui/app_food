import { useEffect, useState, useRef } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { colors, spacing, radius, fontSize, LiveMap, type MapMarker } from "@superapp/ui";
import { fetchDriverLocation } from "@superapp/api";
import type { Coordinates } from "@superapp/types";

// وجهة التسليم الافتراضية (تأتي من الطلب لاحقاً)
const DESTINATION: Coordinates = { lat: 24.83, lng: 46.63 };

export default function TrackOrder() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const [driver, setDriver] = useState<Coordinates | null>(null);
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!orderId) return;
    const poll = async () => {
      const loc = await fetchDriverLocation(orderId);
      setDriver(loc);
      setLoading(false);
    };
    poll();
    // استطلاع كل 3 ثوانٍ لتتبّع مباشر
    timer.current = setInterval(poll, 3000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [orderId]);

  const markers: MapMarker[] = [
    { id: "dest", lat: DESTINATION.lat, lng: DESTINATION.lng, label: "🏠 وجهتك", color: colors.success },
  ];
  if (driver) {
    markers.push({ id: "driver", lat: driver.lat, lng: driver.lng, label: "🚗 السائق", color: colors.accent });
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: `تتبّع الطلب #${orderId}` }} />
      <LiveMap markers={markers} showRoute height={340} />

      <View style={styles.sheet}>
        <View style={styles.grab} />
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : driver ? (
          <>
            <View style={styles.etaRow}>
              <View>
                <Text style={styles.etaLabel}>وقت الوصول المتوقّع</Text>
                <Text style={styles.eta}>١٥–٢٠ دقيقة</Text>
              </View>
              <View style={styles.driverAvatar}>
                <Text style={{ fontSize: 24 }}>🧑‍✈️</Text>
              </View>
            </View>
            <View style={styles.progressTrack}>
              <View style={styles.progressFill} />
            </View>
            <Text style={styles.status}>🛵 السائق في الطريق إليك</Text>
            <View style={styles.liveRow}>
              <View style={styles.liveDot} />
              <Text style={styles.live}>مباشر · يُحدّث كل ٣ ثوانٍ</Text>
            </View>
          </>
        ) : (
          <Text style={styles.status}>⏳ بانتظار انطلاق السائق…</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    margin: spacing.md,
    marginTop: -spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.bg,
    borderRadius: radius.xl,
    gap: spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  grab: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: "center" },
  etaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  etaLabel: { fontSize: fontSize.sm, color: colors.textMuted },
  eta: { fontSize: fontSize.xxl, fontWeight: "900", color: colors.text },
  driverAvatar: {
    width: 52, height: 52, borderRadius: radius.full,
    backgroundColor: colors.surface, alignItems: "center", justifyContent: "center",
  },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceAlt, overflow: "hidden" },
  progressFill: { width: "65%", height: "100%", backgroundColor: colors.primary, borderRadius: 3 },
  status: { fontSize: fontSize.md, fontWeight: "800", color: colors.text },
  liveRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  live: { fontSize: fontSize.xs, color: colors.textSecondary, fontWeight: "700" },
});
