import { useEffect, useRef, useState } from "react";
import { View, Text, FlatList, StyleSheet, Linking, TouchableOpacity, ActivityIndicator, RefreshControl } from "react-native";
import { colors, spacing, radius, fontSize, shadow, roleAccent, LiveMap, type MapMarker } from "@superapp/ui";
import { formatPrice, mockMerchants, pushDriverLocation } from "@superapp/api";
import type { Order, Coordinates } from "@superapp/types";
import { useStore, DELIVERY_NEXT_LABEL } from "../lib/store";

const PICKUP: Coordinates = { lat: 24.71, lng: 46.67 };
const DESTINATION: Coordinates = { lat: 24.83, lng: 46.63 };
const BLUE = roleAccent.driver;

function ActiveMissionMap({ orderId }: { orderId: string }) {
  const [pos, setPos] = useState<Coordinates>(PICKUP);
  const progress = useRef(0);

  useEffect(() => {
    const tick = () => {
      progress.current = Math.min(progress.current + 0.08, 1);
      const t = progress.current;
      const next = {
        lat: PICKUP.lat + (DESTINATION.lat - PICKUP.lat) * t,
        lng: PICKUP.lng + (DESTINATION.lng - PICKUP.lng) * t,
      };
      setPos(next);
      pushDriverLocation(orderId, next).catch(() => {});
    };
    tick();
    const id = setInterval(tick, 3000);
    return () => clearInterval(id);
  }, [orderId]);

  const markers: MapMarker[] = [
    { id: "pickup", lat: PICKUP.lat, lng: PICKUP.lng, label: "🏪 الاستلام", color: colors.text },
    { id: "me", lat: pos.lat, lng: pos.lng, label: "🚗 أنت", color: BLUE },
    { id: "dest", lat: DESTINATION.lat, lng: DESTINATION.lng, label: "🏠 العميل", color: colors.primary },
  ];

  return (
    <View style={styles.mapWrap}>
      <LiveMap markers={markers} showRoute height={220} />
      <View style={styles.broadcastPill}>
        <View style={styles.liveDot} />
        <Text style={styles.broadcastText}>يُبثّ موقعك مباشرة</Text>
      </View>
    </View>
  );
}

export default function DriverHome() {
  const { orders, accept, advance, myDriverId, loading, source, refresh } = useStore();

  const available = orders.filter(
    (o) => !o.driverId && ["ready", "preparing", "pending"].includes(o.status),
  );
  const mine = orders.filter(
    (o) => o.driverId === myDriverId && ["assigned", "picked_up", "on_the_way"].includes(o.status),
  );

  if (loading && !orders.length) {
    return (
      <View style={styles.loaderBox}>
        <ActivityIndicator size="large" color={BLUE} />
        <Text style={styles.empty}>جارٍ تحميل التوصيلات…</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={mine.length ? mine : available}
      keyExtractor={(o) => o.id}
      contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      ListHeaderComponent={
        <View style={{ gap: spacing.md }}>
          <View style={styles.onlineBar}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>متصل · جاهز لاستلام التوصيلات</Text>
            <Text style={styles.earnings}>{source === "backend" ? "🟢" : "🟡"}</Text>
          </View>
          {mine.length > 0 && <ActiveMissionMap orderId={mine[0].id} />}
          <Text style={styles.heading}>
            {mine.length ? "مهمتك الحالية" : `${available.length} توصيلات متاحة`}
          </Text>
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>لا توجد توصيلات متاحة الآن 🚗</Text>}
      renderItem={({ item }) => (
        <DeliveryCard
          order={item}
          isMine={item.driverId === myDriverId}
          onAccept={() => accept(item.id)}
          onAdvance={() => advance(item.id)}
        />
      )}
    />
  );
}

function DeliveryCard({ order, isMine, onAccept, onAdvance }: {
  order: Order; isMine: boolean; onAccept: () => void; onAdvance: () => void;
}) {
  const merchant = mockMerchants.find((m) => m.id === order.merchantId);
  const { lat, lng } = order.deliveryAddress.coordinates;

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.payPill}>
          <Text style={styles.payText}>{formatPrice(order.deliveryFee)}</Text>
        </View>
        <Text style={styles.orderId}>#{order.id}</Text>
      </View>

      {/* المسار */}
      <View style={styles.leg}>
        <View style={[styles.legDot, { backgroundColor: colors.text }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.legLabel}>استلام من</Text>
          <Text style={styles.legValue}>{merchant?.name ?? "المتجر"}</Text>
        </View>
      </View>
      <View style={styles.legLine} />
      <View style={styles.leg}>
        <View style={[styles.legDot, { backgroundColor: colors.primary }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.legLabel}>تسليم إلى</Text>
          <Text style={styles.legValue}>{order.deliveryAddress.line1}</Text>
        </View>
        <TouchableOpacity
          onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`)}
          style={styles.mapBtn}
        >
          <Text style={styles.mapBtnText}>🧭</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />
      <Text style={styles.summary}>
        {order.lines.reduce((s, l) => s + l.quantity, 0)} أصناف · الإجمالي {formatPrice(order.total)}
      </Text>

      <TouchableOpacity
        style={[styles.actionBtn, isMine ? styles.actionMine : styles.actionAccept]}
        onPress={isMine ? onAdvance : onAccept}
        activeOpacity={0.9}
      >
        <Text style={styles.actionText}>
          {isMine ? DELIVERY_NEXT_LABEL[order.status] : "قبول التوصيل"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  loaderBox: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, backgroundColor: colors.surface },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: spacing.xl },
  onlineBar: {
    flexDirection: "row", alignItems: "center", gap: spacing.sm,
    backgroundColor: colors.bg, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, ...shadow.subtle,
  },
  onlineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  onlineText: { flex: 1, fontSize: fontSize.sm, fontWeight: "700", color: colors.text },
  earnings: { fontSize: fontSize.sm },
  heading: { fontSize: fontSize.xl, fontWeight: "900", color: colors.text },
  mapWrap: { position: "relative" },
  broadcastPill: {
    position: "absolute", top: spacing.sm, alignSelf: "center", flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: colors.bg, paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.full, ...shadow.card,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: BLUE },
  broadcastText: { fontSize: fontSize.xs, fontWeight: "800", color: colors.text },

  card: { backgroundColor: colors.bg, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm, ...shadow.card },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  payPill: { backgroundColor: colors.primary, paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.full },
  payText: { color: colors.textInverse, fontWeight: "900", fontSize: fontSize.sm },
  orderId: { fontSize: fontSize.sm, fontWeight: "800", color: colors.textMuted },
  leg: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  legDot: { width: 12, height: 12, borderRadius: 6 },
  legLine: { width: 2, height: 18, backgroundColor: colors.border, marginLeft: 5 },
  legLabel: { fontSize: fontSize.xs, color: colors.textMuted },
  legValue: { fontSize: fontSize.md, fontWeight: "700", color: colors.text },
  mapBtn: { width: 40, height: 40, borderRadius: radius.full, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  mapBtnText: { fontSize: 18 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 2 },
  summary: { fontSize: fontSize.sm, color: colors.textSecondary, textAlign: "right" },
  actionBtn: { paddingVertical: spacing.md, borderRadius: radius.full, alignItems: "center", marginTop: 4 },
  actionAccept: { backgroundColor: BLUE },
  actionMine: { backgroundColor: colors.text },
  actionText: { color: colors.textInverse, fontWeight: "800", fontSize: fontSize.md },
});
