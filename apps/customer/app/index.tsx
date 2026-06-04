import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  colors,
  spacing,
  radius,
  fontSize,
  shadow,
  SearchBar,
  CategoryItem,
  RestaurantCard,
  SectionHeader,
} from "@superapp/ui";
import { loadMerchants, formatPrice } from "@superapp/api";
import type { ServiceCategory, Merchant } from "@superapp/types";
import { useCart } from "../lib/cart";

const CATEGORIES: { key: ServiceCategory | "all"; label: string; icon: string }[] = [
  { key: "all", label: "الكل", icon: "🍽️" },
  { key: "restaurant", label: "مطاعم", icon: "🍔" },
  { key: "grocery", label: "بقالة", icon: "🛒" },
  { key: "restaurant", label: "حلويات", icon: "🍰" },
  { key: "grocery", label: "قهوة", icon: "☕" },
  { key: "restaurant", label: "بيتزا", icon: "🍕" },
  { key: "restaurant", label: "صحي", icon: "🥗" },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState(0);
  const router = useRouter();
  const { count, subtotal } = useCart();
  const insets = useSafeAreaInsets();

  const [all, setAll] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMerchants()
      .then(({ data }) => setAll(data))
      .finally(() => setLoading(false));
  }, []);

  const merchants = useMemo(() => {
    const q = search.trim();
    return q ? all.filter((m) => m.name.includes(q)) : all;
  }, [search, all]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={merchants}
        keyExtractor={(m, i) => m.id + i}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* رأس العنوان */}
            <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
              <TouchableOpacity style={styles.address} activeOpacity={0.7}>
                <Text style={styles.addressLabel}>التوصيل إلى</Text>
                <Text style={styles.addressValue}>حي الياسمين ▾</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.avatar} onPress={() => router.push("/orders")}>
                <Text style={{ fontSize: 18 }}>📦</Text>
              </TouchableOpacity>
            </View>

            {/* البحث */}
            <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.md }}>
              <SearchBar value={search} onChangeText={setSearch} />
            </View>

            {/* الفئات الأفقية */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: spacing.sm, paddingBottom: spacing.md }}
            >
              {CATEGORIES.map((c, i) => (
                <CategoryItem
                  key={i}
                  icon={c.icon}
                  label={c.label}
                  active={activeCat === i}
                  onPress={() => setActiveCat(i)}
                />
              ))}
            </ScrollView>

            {/* بانر عرض */}
            <View style={styles.banner}>
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>توصيل مجاني 🎉</Text>
                <Text style={styles.bannerSub}>على أول طلب لك من أي مطعم</Text>
              </View>
              <Text style={{ fontSize: 40 }}>🛵</Text>
            </View>

            <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.lg }}>
              <SectionHeader title="المطاعم القريبة منك" />
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={{ paddingHorizontal: spacing.md }}>
            <RestaurantCard
              name={item.name}
              imageUrl={item.coverUrl}
              rating={item.rating}
              deliveryFee={index % 2 === 0 ? "مجاني" : `${(item.deliveryFee / 100).toFixed(0)} ر.س`}
              estimatedMinutes={item.estimatedMinutes}
              isOpen={item.isOpen}
              promoLabel={index === 0 ? "خصم ٢٠٪" : undefined}
              onPress={() => router.push(`/merchant/${item.id}`)}
            />
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>لا توجد نتائج لبحثك</Text>
        }
      />

      {/* شريط السلة السفلي الثابت */}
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
  loader: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  address: {},
  addressLabel: { fontSize: fontSize.xs, color: colors.textMuted, fontWeight: "600" },
  addressValue: { fontSize: fontSize.lg, color: colors.text, fontWeight: "800" },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  banner: {
    marginHorizontal: spacing.md,
    backgroundColor: "#E7F9F0",
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
  },
  bannerTitle: { fontSize: fontSize.lg, fontWeight: "800", color: colors.text },
  bannerSub: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: spacing.xl },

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
