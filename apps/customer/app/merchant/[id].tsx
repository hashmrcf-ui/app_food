import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing, radius, fontSize, shadow } from "@superapp/ui";
import { loadMerchants, loadProducts, formatPrice } from "@superapp/api";
import type { Merchant, Product } from "@superapp/types";
import { useCart } from "../../lib/cart";

export default function MerchantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { add, lines, count, subtotal } = useCart();
  const insets = useSafeAreaInsets();

  const [merchant, setMerchant] = useState<Merchant | undefined>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([loadMerchants(), loadProducts(id)])
      .then(([m, p]) => {
        setMerchant(m.data.find((x) => x.id === id));
        setProducts(p.data);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen options={{ headerTransparent: true, title: "" }} />
      <FlatList
        data={products}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* صورة البطل */}
            <Image source={{ uri: merchant?.coverUrl }} style={styles.hero} />

            {/* بطاقة معلومات المطعم */}
            <View style={styles.info}>
              <Text style={styles.name}>{merchant?.name}</Text>
              <View style={styles.metaRow}>
                <View style={styles.ratingPill}>
                  <Text style={styles.ratingText}>★ {merchant?.rating.toFixed(1)}</Text>
                </View>
                <Text style={styles.metaText}>
                  · {merchant?.estimatedMinutes} دقيقة · توصيل{" "}
                  {merchant ? formatPrice(merchant.deliveryFee) : ""}
                </Text>
              </View>
              <View style={styles.deliveryCard}>
                <Text style={styles.deliveryIcon}>🛵</Text>
                <Text style={styles.deliveryText}>
                  توصيل سريع · يصل خلال {merchant?.estimatedMinutes} دقيقة
                </Text>
              </View>
            </View>

            <Text style={styles.menuTitle}>القائمة</Text>
          </View>
        }
        renderItem={({ item }) => {
          const qty = lines.find((l) => l.productId === item.id)?.quantity ?? 0;
          return (
            <View style={styles.item}>
              <View style={{ flex: 1, gap: 4, paddingLeft: spacing.sm }}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                {item.description ? (
                  <Text style={styles.itemDesc} numberOfLines={2}>
                    {item.description}
                  </Text>
                ) : null}
                <Text style={styles.itemPrice}>{formatPrice(item.price, item.currency)}</Text>
              </View>
              <View>
                <Image source={{ uri: item.imageUrl }} style={styles.itemImg} />
                <TouchableOpacity style={styles.addBtn} onPress={() => add(item)}>
                  <Text style={styles.addBtnText}>{qty > 0 ? qty : "+"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {count > 0 && (
        <TouchableOpacity
          style={[styles.cartBar, { paddingBottom: insets.bottom + spacing.sm }]}
          onPress={() => router.push("/cart")}
          activeOpacity={0.9}
        >
          <View style={styles.cartCount}>
            <Text style={styles.cartCountText}>{count}</Text>
          </View>
          <Text style={styles.cartBarText}>عرض السلة</Text>
          <Text style={styles.cartBarText}>{formatPrice(subtotal)}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  hero: { width: "100%", height: 220, backgroundColor: colors.surfaceAlt },
  info: { padding: spacing.md, gap: spacing.sm },
  name: { fontSize: fontSize.xxl, fontWeight: "900", color: colors.text },
  metaRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, flexWrap: "wrap" },
  ratingPill: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  ratingText: { fontSize: fontSize.sm, fontWeight: "800", color: colors.text },
  metaText: { fontSize: fontSize.sm, color: colors.textSecondary },
  deliveryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  deliveryIcon: { fontSize: 20 },
  deliveryText: { fontSize: fontSize.sm, color: colors.text, fontWeight: "600" },
  menuTitle: {
    fontSize: fontSize.xl,
    fontWeight: "900",
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  item: {
    flexDirection: "row",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: "center",
  },
  itemTitle: { fontSize: fontSize.md, fontWeight: "800", color: colors.text },
  itemDesc: { fontSize: fontSize.sm, color: colors.textMuted, lineHeight: 18 },
  itemPrice: { fontSize: fontSize.md, fontWeight: "800", color: colors.text, marginTop: 2 },
  itemImg: { width: 96, height: 96, borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  addBtn: {
    position: "absolute",
    bottom: -10,
    right: -6,
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    ...shadow.card,
  },
  addBtnText: { color: colors.text, fontWeight: "900", fontSize: fontSize.lg },

  cartBar: {
    position: "absolute",
    left: spacing.md,
    right: spacing.md,
    bottom: 0,
    marginBottom: spacing.md,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    ...shadow.card,
  },
  cartCount: {
    backgroundColor: "rgba(255,255,255,0.25)",
    minWidth: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  cartCountText: { color: colors.textInverse, fontWeight: "800", fontSize: fontSize.sm },
  cartBarText: { color: colors.textInverse, fontWeight: "800", fontSize: fontSize.md },
});
