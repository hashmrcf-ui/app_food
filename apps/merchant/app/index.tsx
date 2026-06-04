import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from "react-native";
import { colors, spacing, radius, fontSize, shadow } from "@superapp/ui";
import { formatPrice } from "@superapp/api";
import type { OrderStatus } from "@superapp/types";
import { useStore, NEXT_LABEL } from "../lib/store";

const STATUS_AR: Record<OrderStatus, string> = {
  pending: "جديد", accepted: "مقبول", preparing: "قيد التحضير", ready: "جاهز",
  assigned: "مع السائق", picked_up: "استُلم", on_the_way: "في الطريق",
  delivered: "تم التوصيل", cancelled: "ملغى",
};

export default function MerchantOrders() {
  const { orders, advance, loading, source, refresh } = useStore();
  const newCount = orders.filter((o) => o.status === "pending").length;
  const revenue = orders.reduce((s, o) => s + o.total, 0);

  if (loading && !orders.length) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={colors.text} />
        <Text style={styles.loaderText}>جارٍ تحميل الطلبات…</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => o.id}
      contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      ListEmptyComponent={<Text style={styles.empty}>لا توجد طلبات بعد — اسحب للتحديث</Text>}
      ListHeaderComponent={
        <View style={{ gap: spacing.md, marginBottom: spacing.xs }}>
          {/* بطاقات إحصائية */}
          <View style={styles.stats}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{newCount}</Text>
              <Text style={styles.statLabel}>طلبات جديدة</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{orders.length}</Text>
              <Text style={styles.statLabel}>إجمالي الطلبات</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{(revenue / 100).toFixed(0)}</Text>
              <Text style={styles.statLabel}>الإيراد (ر.س)</Text>
            </View>
          </View>
          <Text style={styles.source}>
            {source === "backend" ? "🟢 متصل بـ Medusa" : "🟡 وضع تجريبي"}
          </Text>
        </View>
      }
      renderItem={({ item }) => {
        const canAdvance = ["pending", "accepted", "preparing"].includes(item.status);
        const isNew = item.status === "pending";
        return (
          <View style={[styles.card, isNew && styles.cardNew]}>
            <View style={styles.row}>
              <View style={[styles.chip, isNew ? styles.chipNew : styles.chipNormal]}>
                <Text style={[styles.chipText, isNew && { color: colors.textInverse }]}>
                  {STATUS_AR[item.status]}
                </Text>
              </View>
              <Text style={styles.orderId}>#{item.id}</Text>
            </View>

            {item.lines.map((l) => (
              <View key={l.productId} style={styles.lineRow}>
                <Text style={styles.linePrice}>{formatPrice(l.price * l.quantity)}</Text>
                <Text style={styles.lineTitle} numberOfLines={1}>{l.title}</Text>
                <View style={styles.qtyBadge}><Text style={styles.qtyText}>{l.quantity}</Text></View>
              </View>
            ))}

            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.total}>{formatPrice(item.total)}</Text>
              <Text style={styles.addr} numberOfLines={1}>📍 {item.deliveryAddress.line1}</Text>
            </View>

            {canAdvance && (
              <TouchableOpacity
                style={[styles.actionBtn, isNew && styles.actionBtnNew]}
                onPress={() => advance(item.id)}
                activeOpacity={0.9}
              >
                <Text style={[styles.actionText, isNew && { color: colors.textInverse }]}>
                  {NEXT_LABEL[item.status]}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, backgroundColor: colors.surface },
  loaderText: { color: colors.textMuted, fontSize: fontSize.md },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: spacing.xl },
  stats: { flexDirection: "row", gap: spacing.sm },
  statCard: { flex: 1, backgroundColor: colors.bg, borderRadius: radius.lg, padding: spacing.md, alignItems: "center", ...shadow.subtle },
  statValue: { fontSize: fontSize.xxl, fontWeight: "900", color: colors.text },
  statLabel: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  source: { fontSize: fontSize.xs, color: colors.textMuted, fontWeight: "700", textAlign: "right" },
  card: { backgroundColor: colors.bg, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm, ...shadow.card },
  cardNew: { borderWidth: 2, borderColor: colors.text },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  chip: { paddingHorizontal: spacing.sm, paddingVertical: 5, borderRadius: radius.full },
  chipNew: { backgroundColor: colors.text },
  chipNormal: { backgroundColor: colors.surface },
  chipText: { fontSize: fontSize.xs, fontWeight: "800", color: colors.text },
  orderId: { fontSize: fontSize.sm, fontWeight: "800", color: colors.textMuted },
  lineRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  linePrice: { fontSize: fontSize.sm, color: colors.textSecondary },
  lineTitle: { flex: 1, fontSize: fontSize.sm, color: colors.text, textAlign: "right", fontWeight: "600" },
  qtyBadge: { backgroundColor: colors.surface, minWidth: 26, height: 26, borderRadius: radius.full, alignItems: "center", justifyContent: "center" },
  qtyText: { fontSize: fontSize.xs, fontWeight: "800", color: colors.text },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 2 },
  addr: { fontSize: fontSize.sm, color: colors.textMuted, flex: 1, textAlign: "right" },
  total: { fontSize: fontSize.lg, fontWeight: "900", color: colors.text },
  actionBtn: { backgroundColor: colors.surface, paddingVertical: spacing.md, borderRadius: radius.full, alignItems: "center", marginTop: 4 },
  actionBtnNew: { backgroundColor: colors.text },
  actionText: { fontWeight: "800", fontSize: fontSize.md, color: colors.text },
});
