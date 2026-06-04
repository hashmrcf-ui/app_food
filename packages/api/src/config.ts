// ============================================================
// إعداد الاتصال بالباك إند (Medusa)
// ============================================================

export const MEDUSA_CONFIG = {
  // عنوان Medusa. على المحاكي/الويب: localhost.
  // على جهاز حقيقي عبر Expo Go: استبدله بـ IP الجهاز المضيف.
  baseUrl: process.env.EXPO_PUBLIC_MEDUSA_URL ?? "http://localhost:9000",
  // مفتاح النشر العام (publishable key) من seed
  publishableKey:
    process.env.EXPO_PUBLIC_MEDUSA_PK ??
    "pk_9f25907f6f2c376da0c5e89445276c2ea4349db8fb2e757e17076923e59791be",
};

// تفعيل/تعطيل البيانات الحقيقية. عند false يرجع للـ mock.
export const USE_REAL_BACKEND =
  (process.env.EXPO_PUBLIC_USE_BACKEND ?? "true") === "true";
