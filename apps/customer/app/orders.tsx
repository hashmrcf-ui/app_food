import { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { colors, spacing, radius, fontSize, shadow } from "@superapp/ui";
import { loadOrders, formatPrice } from "@superapp/api";
import type { OrderStatus, Order } from "@superapp/types";

const STATUS_AR: Record<OrderStatus, { label: string; color: string; icon: string }> = {
  pending: { label: "بانتظار القبول", color: colors.warning, icon: "🕒" },
  accepted: { label: "تم القبول", color: colors.primary, icon: "✅" },
  preparing: { label: "قيد التحضير", color: colors.primary, icon: "👨‍🍳" },
  ready: { label: "جاهز", color: colors.primary, icon: "📦" },
  assigned: { label: "أُسند لسائق", color: colors.primary, icon: "🚗" },
  picked_up: { label: "استلمه السائق", color: colors.primary, icon: "🛵" },
  on_the_way: { label: "في الطريق إليك", color: colors.primary, icon: "🛵" },
  delivered: { label: "تم التوصيل", color: colors.success, icon: "🎉" },
  cancelled: { label: "ملغى", color: colors.danger, icon: "✖️" },
};

const STEPS: OrderStatus[] = ["pending", "preparing", "on_the_way", "delivered"];

export default function Orders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders().then(({ data }) => setOrders(data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => o.id}
      contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}
      ListEmptyComponent={
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.empty}>لا توجد طلبات بعد</Text>
        </View>
      }
      renderItem={({ item }) => {
        const st = STATUS_AR[item.status];
        const activeStep = STEPS.indexOf(
          item.status === "delivered" ? "delivered"
            : ["on_the_way", "picked_up", "assigned"].includes(item.status) ? "on_the_way"
            : ["accepted", "preparing", "ready"].includes(item.status) ? "preparing"
            : "pending",
        );
        const isActive = !["delivered", "cancelled"].includes(item.status);
        return (
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.statusChip, { backgroundColor: st.color + "18" }]}>
                <Text style={[styles.statusText, { color: st.color }]}>
                  {st.icon} {st.label}
                </Text>
              </View>
              <Text style={styles.orderId}>#{item.id}</Text>
            </View>

            <Text style={styles.merchant}>متجر Medusa</Text>

            {/* شريط التقدّم */}
            <View style={styles.steps}>
              {STEPS.map((s, i) => (
                <View key={s} style={styles.stepWrap}>
                  <View style={[styles.dot, { backgroundColor: i <= activeStep ? colors.primary : colors.border }]} />
                  {i < STEPS.length - 1 && (
                    <View style={[styles.bar, { backgroundColor: i < activeStep ? colors.primary : colors.border }]} />
                  )}
                </View>
              ))}
            </View>

            <View style={styles.row}>
              <Text style={styles.total}>{formatPrice(item.total)}</Text>
              <Text style={styles.items}>{item.lines.length} أصناف</Text>
            </View>

            {isActive && (
              <TouchableOpacity style={styles.trackBtn} onPress={() => router.push(`/track/${item.id}`)}>
                <Text style={styles.trackBtnText}>🗺️ تتبّع مباشر</Text>
              </TouchableOpacity>
            )}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80, gap: spacing.sm },
  emptyIcon: { fontSize: 56 },
  empty: { textAlign: "center", color: colors.textMuted, fontSize: fontSize.md },
  card: { backgroundColor: colors.bg, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm, ...shadow.card },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statusChip: { paddingHorizontal: spacing.sm, paddingVertical: 5, borderRadius: radius.full },
  statusText: { fontSize: fontSize.xs, fontWeight: "800" },
  orderId: { fontSize: fontSize.sm, color: colors.textMuted, fontWeight: "700" },
  merchant: { fontSize: fontSize.lg, fontWeight: "900", color: colors.text },
  steps: { flexDirection: "row", alignItems: "center", marginVertical: spacing.xs },
  stepWrap: { flexDirection: "row", alignItems: "center", flex: 1 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  bar: { flex: 1, height: 3 },
  items: { fontSize: fontSize.sm, color: colors.textMuted },
  total: { fontSize: fontSize.md, fontWeight: "900", color: colors.text },
  trackBtn: {
    backgroundColor: colors.text,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    alignItems: "center",
    marginTop: 4,
  },
  trackBtnText: { color: colors.textInverse, fontWeight: "800", fontSize: fontSize.sm },
});
