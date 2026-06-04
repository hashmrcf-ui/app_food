import { useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing, radius, fontSize, shadow } from "@superapp/ui";
import { formatPrice, checkout as createOrder, USE_REAL_BACKEND } from "@superapp/api";
import { useCart } from "../lib/cart";

const DELIVERY_FEE = 1000;

export default function Cart() {
  const { lines, add, remove, subtotal, clear } = useCart();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [placing, setPlacing] = useState(false);
  const fee = DELIVERY_FEE;
  const total = subtotal + (lines.length ? fee : 0);

  async function checkout() {
    if (!USE_REAL_BACKEND) {
      clear();
      router.replace("/orders");
      return;
    }
    setPlacing(true);
    try {
      const order = await createOrder(
        lines.map((l) => ({ variantId: l.productId, quantity: l.quantity })),
        { email: "customer@superapp.local", addressLine: "حي الياسمين، مبنى 12", city: "الرياض" },
      );
      clear();
      Alert.alert(
        "تم الطلب بنجاح ✅",
        `رقم الطلب #${order.displayId}\nالإجمالي ${formatPrice(order.total)}`,
        [{ text: "تتبّع الطلب", onPress: () => router.replace("/orders") }],
      );
    } catch (e: any) {
      Alert.alert("تعذّر إتمام الطلب", String(e?.message ?? e).slice(0, 200));
    } finally {
      setPlacing(false);
    }
  }

  if (!lines.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyText}>سلتك فارغة</Text>
        <Text style={styles.emptySub}>أضف أصنافاً من المطاعم لتبدأ طلبك</Text>
        <TouchableOpacity style={styles.browseBtn} onPress={() => router.replace("/")}>
          <Text style={styles.browseBtnText}>تصفّح المطاعم</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={lines}
        keyExtractor={(l) => l.productId}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 200 }}
        ListHeaderComponent={<Text style={styles.heading}>مراجعة الطلب</Text>}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }) => (
          <View style={styles.line}>
            <View style={styles.stepper}>
              <TouchableOpacity onPress={() => remove(item.productId)} style={styles.stepBtn}>
                <Text style={styles.stepText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qty}>{item.quantity}</Text>
              <TouchableOpacity
                onPress={() =>
                  add({
                    id: item.productId,
                    merchantId: "store",
                    title: item.title,
                    price: item.price,
                    currency: "SAR",
                    available: true,
                  })
                }
                style={styles.stepBtn}
              >
                <Text style={styles.stepText}>+</Text>
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1, alignItems: "flex-end" }}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.linePrice}>{formatPrice(item.price * item.quantity)}</Text>
            </View>
          </View>
        )}
      />

      {/* بطاقة الملخّص والدفع السفلية */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Row label="المجموع الفرعي" value={formatPrice(subtotal)} />
        <Row label="رسوم التوصيل" value={formatPrice(fee)} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>الإجمالي</Text>
          <Text style={styles.totalValue}>{formatPrice(total)}</Text>
        </View>
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={checkout}
          disabled={placing}
          activeOpacity={0.9}
        >
          <Text style={styles.checkoutText}>
            {placing ? "جارٍ إرسال الطلب…" : `تأكيد الطلب · ${formatPrice(total)}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowValue}>{value}</Text>
      <Text style={styles.rowLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm, backgroundColor: colors.bg, padding: spacing.lg },
  emptyIcon: { fontSize: 64 },
  emptyText: { fontSize: fontSize.xl, fontWeight: "800", color: colors.text },
  emptySub: { fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.md },
  browseBtn: { backgroundColor: colors.accent, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.full },
  browseBtnText: { color: colors.textInverse, fontWeight: "800", fontSize: fontSize.md },

  heading: { fontSize: fontSize.xl, fontWeight: "900", color: colors.text, marginBottom: spacing.md },
  sep: { height: 1, backgroundColor: colors.border },
  line: { flexDirection: "row", alignItems: "center", paddingVertical: spacing.md, gap: spacing.md },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: 4,
  },
  stepBtn: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  stepText: { fontSize: fontSize.lg, fontWeight: "900", color: colors.text },
  qty: { minWidth: 24, textAlign: "center", fontWeight: "800", fontSize: fontSize.md },
  title: { fontSize: fontSize.md, fontWeight: "700", color: colors.text },
  linePrice: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },

  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadow.card,
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  rowLabel: { fontSize: fontSize.sm, color: colors.textSecondary },
  rowValue: { fontSize: fontSize.sm, color: colors.text, fontWeight: "600" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  totalLabel: { fontSize: fontSize.lg, fontWeight: "900", color: colors.text },
  totalValue: { fontSize: fontSize.lg, fontWeight: "900", color: colors.text },
  checkoutBtn: {
    backgroundColor: colors.accent,
    height: 54,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
  },
  checkoutText: { color: colors.textInverse, fontWeight: "800", fontSize: fontSize.md },
});
