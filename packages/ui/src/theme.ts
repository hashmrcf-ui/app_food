// ============================================================
// الهوية البصرية — مستوحاة من Uber Eats (نظيف، أبيض/أسود، أخضر)
// ============================================================

export const colors = {
  primary: "#06C167", // أخضر Uber Eats
  primaryDark: "#04A356",
  accent: "#000000", // الأسود = الإجراء الأساسي (أزرار)
  success: "#06C167",
  danger: "#E11900",
  warning: "#FFA600",

  bg: "#FFFFFF",
  surface: "#F6F6F6", // رمادي فاتح جداً للخلفيات
  surfaceAlt: "#EEEEEE",
  border: "#E8E8E8",

  text: "#000000",
  textSecondary: "#545454",
  textMuted: "#757575",
  textInverse: "#FFFFFF",

  // ألوان مساعدة
  ratingStar: "#000000",
  overlay: "rgba(0,0,0,0.04)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
};

// ظلال خفيفة بأسلوب البطاقات الحديثة
export const shadow = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  subtle: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
};

/** ألوان مميزة لكل دور */
export const roleAccent = {
  customer: colors.primary,
  merchant: "#000000",
  driver: "#276EF1", // أزرق Uber للسائق
};
