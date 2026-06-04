import React from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
  StyleSheet,
  ViewStyle,
  ActivityIndicator,
} from "react-native";
import { colors, radius, spacing, fontSize, shadow } from "./theme";

// ============================================================
// مكونات واجهة بأسلوب Uber Eats
// ============================================================

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  small,
}: {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "green" | "outline";
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
}) {
  const isOutline = variant === "outline";
  const bg =
    variant === "green" ? colors.primary : variant === "outline" ? "transparent" : colors.accent;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[
        styles.btn,
        small && styles.btnSmall,
        { backgroundColor: bg, opacity: disabled ? 0.4 : 1 },
        isOutline && { borderWidth: 1.5, borderColor: colors.border },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? colors.text : colors.textInverse} />
      ) : (
        <Text style={[styles.btnText, { color: isOutline ? colors.text : colors.textInverse }]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Badge({ label, color = colors.text }: { label: string; color?: string }) {
  return (
    <View style={styles.badge}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

// شريط بحث بأسلوب Uber Eats
export function SearchBar({
  value,
  onChangeText,
  placeholder = "ابحث عن مطعم أو منتج",
}: {
  value?: string;
  onChangeText?: (t: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.search}>
      <Text style={styles.searchIcon}>🔍</Text>
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        textAlign="right"
      />
    </View>
  );
}

// عنصر فئة دائري بأيقونة
export function CategoryItem({
  icon,
  label,
  active,
  onPress,
}: {
  icon: string;
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.cat} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.catCircle, active && styles.catCircleActive]}>
        <Text style={styles.catIcon}>{icon}</Text>
      </View>
      <Text style={[styles.catLabel, active && styles.catLabelActive]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// بطاقة مطعم بأسلوب Uber Eats (صورة كبيرة + قلب + بادج توصيل + تقييم)
export function RestaurantCard({
  name,
  imageUrl,
  rating,
  deliveryFee,
  estimatedMinutes,
  isOpen,
  promoLabel,
  onPress,
}: {
  name: string;
  imageUrl?: string;
  rating: number;
  deliveryFee: string;
  estimatedMinutes: number;
  isOpen: boolean;
  promoLabel?: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.rCard}>
      <View>
        <Image source={{ uri: imageUrl }} style={styles.rImage} />
        {/* زر المفضلة */}
        <View style={styles.heart}>
          <Text style={{ fontSize: 16 }}>🤍</Text>
        </View>
        {/* بادج رسوم التوصيل */}
        <View style={styles.feeBadge}>
          <Text style={styles.feeBadgeText}>
            {deliveryFee === "0" || deliveryFee === "مجاني" ? "توصيل مجاني" : `توصيل ${deliveryFee}`}
          </Text>
        </View>
        {promoLabel ? (
          <View style={styles.promo}>
            <Text style={styles.promoText}>{promoLabel}</Text>
          </View>
        ) : null}
        {!isOpen && (
          <View style={styles.closedOverlay}>
            <Text style={styles.closedText}>مغلق حالياً</Text>
          </View>
        )}
      </View>
      <View style={styles.rInfo}>
        <View style={styles.rRow}>
          <Text style={styles.rName} numberOfLines={1}>
            {name}
          </Text>
          <View style={styles.ratingPill}>
            <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
            <Text style={styles.star}>★</Text>
          </View>
        </View>
        <Text style={styles.rMeta}>
          {estimatedMinutes} دقيقة
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.section}>{title}</Text>;
}

const styles = StyleSheet.create({
  btn: {
    height: 52,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  btnSmall: { height: 40, paddingHorizontal: spacing.md },
  btnText: { fontSize: fontSize.md, fontWeight: "700" },

  card: {
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow.subtle,
  },

  badge: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  badgeText: { fontSize: fontSize.xs, fontWeight: "700" },

  search: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    height: 48,
    gap: spacing.sm,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: fontSize.md, color: colors.text, height: "100%" },

  cat: { alignItems: "center", width: 76, gap: 6 },
  catCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  catCircleActive: { backgroundColor: colors.text },
  catIcon: { fontSize: 30 },
  catLabel: { fontSize: fontSize.xs, color: colors.text, fontWeight: "600" },
  catLabelActive: { color: colors.text, fontWeight: "800" },

  rCard: { marginBottom: spacing.lg },
  rImage: {
    width: "100%",
    height: 170,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceAlt,
  },
  heart: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  feeBadge: {
    position: "absolute",
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.full,
    ...shadow.subtle,
  },
  feeBadgeText: { fontSize: fontSize.xs, fontWeight: "800", color: colors.primary },
  promo: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  promoText: { color: colors.textInverse, fontSize: fontSize.xs, fontWeight: "800" },
  closedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.6)",
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  closedText: { fontWeight: "800", color: colors.text, fontSize: fontSize.md },

  rInfo: { marginTop: spacing.sm, gap: 2 },
  rRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rName: { fontSize: fontSize.lg, fontWeight: "800", color: colors.text, flex: 1 },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  ratingText: { fontSize: fontSize.sm, fontWeight: "800", color: colors.text },
  star: { fontSize: fontSize.sm, color: colors.text },
  rMeta: { fontSize: fontSize.sm, color: colors.textSecondary },

  section: {
    fontSize: fontSize.xl,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.md,
  },
});
