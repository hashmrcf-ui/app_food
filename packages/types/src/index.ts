// ============================================================
// أنواع البيانات المشتركة بين التطبيقات الثلاثة + الباك إند
// ============================================================

/** أدوار المستخدمين في المنصة */
export type UserRole = "customer" | "merchant" | "driver" | "admin";

/** فئات الخدمات (نبدأ بالطعام والبقالة ونتوسّع لاحقاً) */
export type ServiceCategory =
  | "restaurant" // مطاعم
  | "grocery" // بقالة
  | "hotel" // فنادق (لاحقاً)
  | "trip" // رحلات (لاحقاً)
  | "car_rental" // إيجار سيارات (لاحقاً)
  | "beauty" // تجميل (لاحقاً)
  | "construction" // مواد بناء (لاحقاً)
  | "warehouse"; // مستودعات (لاحقاً)

/** حالات الطلب عبر دورة حياته الكاملة */
export type OrderStatus =
  | "pending" // بانتظار قبول المزود
  | "accepted" // قبله المزود
  | "preparing" // قيد التحضير
  | "ready" // جاهز للاستلام
  | "assigned" // أُسند لسائق
  | "picked_up" // استلمه السائق
  | "on_the_way" // في الطريق
  | "delivered" // تم التوصيل
  | "cancelled"; // ملغى

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Address {
  id: string;
  label?: string;
  line1: string;
  city: string;
  coordinates: Coordinates;
}

export interface Merchant {
  id: string;
  name: string;
  category: ServiceCategory;
  logoUrl?: string;
  coverUrl?: string;
  rating: number;
  isOpen: boolean;
  address: Address;
  deliveryFee: number;
  estimatedMinutes: number;
}

export interface Product {
  id: string;
  merchantId: string;
  title: string;
  description?: string;
  imageUrl?: string;
  price: number; // بأصغر وحدة عملة (هللة/سنت)
  currency: string;
  available: boolean;
}

export interface CartLine {
  productId: string;
  title: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerId: string;
  merchantId: string;
  driverId?: string;
  status: OrderStatus;
  lines: CartLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: string;
  deliveryAddress: Address;
  createdAt: string;
  driverLocation?: Coordinates;
}
