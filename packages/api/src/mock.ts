import type { Merchant, Product, Order } from "@superapp/types";

// ============================================================
// بيانات تجريبية — لتشغيل التطبيقات فوراً أثناء التطوير
// تُستبدل تلقائياً ببيانات Medusa الحقيقية عند الربط
// ============================================================

export const mockMerchants: Merchant[] = [
  {
    id: "m1",
    name: "مطعم الذواقة",
    category: "restaurant",
    rating: 4.7,
    isOpen: true,
    deliveryFee: 1000,
    estimatedMinutes: 30,
    logoUrl: "https://picsum.photos/seed/m1/200",
    coverUrl: "https://picsum.photos/seed/m1c/600/300",
    address: {
      id: "a1",
      line1: "شارع الملك فهد",
      city: "الرياض",
      coordinates: { lat: 24.7136, lng: 46.6753 },
    },
  },
  {
    id: "m2",
    name: "بقالة الحي",
    category: "grocery",
    rating: 4.5,
    isOpen: true,
    deliveryFee: 500,
    estimatedMinutes: 20,
    logoUrl: "https://picsum.photos/seed/m2/200",
    coverUrl: "https://picsum.photos/seed/m2c/600/300",
    address: {
      id: "a2",
      line1: "حي النخيل",
      city: "الرياض",
      coordinates: { lat: 24.72, lng: 46.68 },
    },
  },
  {
    id: "m3",
    name: "مشاوي الأصيل",
    category: "restaurant",
    rating: 4.9,
    isOpen: false,
    deliveryFee: 1500,
    estimatedMinutes: 45,
    logoUrl: "https://picsum.photos/seed/m3/200",
    coverUrl: "https://picsum.photos/seed/m3c/600/300",
    address: {
      id: "a3",
      line1: "طريق العليا",
      city: "الرياض",
      coordinates: { lat: 24.69, lng: 46.69 },
    },
  },
];

export const mockProducts: Record<string, Product[]> = {
  m1: [
    { id: "p1", merchantId: "m1", title: "برجر لحم أنغوس", price: 3500, currency: "SAR", available: true, imageUrl: "https://picsum.photos/seed/p1/200", description: "برجر لحم طازج مع جبن وصلصة خاصة" },
    { id: "p2", merchantId: "m1", title: "بيتزا مارجريتا", price: 4500, currency: "SAR", available: true, imageUrl: "https://picsum.photos/seed/p2/200", description: "عجينة إيطالية مع جبن موزاريلا" },
    { id: "p3", merchantId: "m1", title: "بطاطس مقلية", price: 1200, currency: "SAR", available: true, imageUrl: "https://picsum.photos/seed/p3/200" },
  ],
  m2: [
    { id: "p4", merchantId: "m2", title: "حليب طازج 1 لتر", price: 700, currency: "SAR", available: true, imageUrl: "https://picsum.photos/seed/p4/200" },
    { id: "p5", merchantId: "m2", title: "خبز توست", price: 500, currency: "SAR", available: true, imageUrl: "https://picsum.photos/seed/p5/200" },
  ],
  m3: [
    { id: "p6", merchantId: "m3", title: "مشكل مشاوي", price: 8500, currency: "SAR", available: true, imageUrl: "https://picsum.photos/seed/p6/200", description: "تشكيلة لحوم مشوية على الفحم" },
  ],
};

export const mockOrders: Order[] = [
  {
    id: "o1001",
    customerId: "c1",
    merchantId: "m1",
    status: "pending",
    lines: [
      { productId: "p1", title: "برجر لحم أنغوس", price: 3500, quantity: 2 },
      { productId: "p3", title: "بطاطس مقلية", price: 1200, quantity: 1 },
    ],
    subtotal: 8200,
    deliveryFee: 1000,
    total: 9200,
    currency: "SAR",
    deliveryAddress: {
      id: "a9",
      line1: "حي الياسمين، مبنى 12",
      city: "الرياض",
      coordinates: { lat: 24.83, lng: 46.63 },
    },
    createdAt: new Date().toISOString(),
  },
  {
    id: "o1002",
    customerId: "c2",
    merchantId: "m1",
    driverId: "d1",
    status: "on_the_way",
    lines: [{ productId: "p2", title: "بيتزا مارجريتا", price: 4500, quantity: 1 }],
    subtotal: 4500,
    deliveryFee: 1000,
    total: 5500,
    currency: "SAR",
    deliveryAddress: {
      id: "a10",
      line1: "حي العقيق، فيلا 7",
      city: "الرياض",
      coordinates: { lat: 24.77, lng: 46.64 },
    },
    createdAt: new Date(Date.now() - 1800_000).toISOString(),
    driverLocation: { lat: 24.75, lng: 46.66 },
  },
];

/** تنسيق السعر من أصغر وحدة إلى نص معروض */
export function formatPrice(amount: number, currency = "SAR"): string {
  return `${(amount / 100).toFixed(2)} ${currency === "SAR" ? "ر.س" : currency}`;
}
