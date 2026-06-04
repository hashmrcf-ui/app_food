import type { Merchant, Product } from "@superapp/types";
import { MEDUSA_CONFIG } from "./config";

// ============================================================
// عميل Medusa Store الحقيقي — يجلب بيانات فعلية ويحوّلها لأنواعنا
// ============================================================

async function storeFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${MEDUSA_CONFIG.baseUrl}${path}`, {
    headers: { "x-publishable-api-key": MEDUSA_CONFIG.publishableKey },
  });
  if (!res.ok) throw new Error(`Medusa ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

let cachedRegionId: string | null = null;

/** المنطقة الافتراضية (مطلوبة لحساب الأسعار) */
export async function getDefaultRegionId(): Promise<string> {
  if (cachedRegionId) return cachedRegionId;
  const data = await storeFetch<{ regions: Array<{ id: string }> }>(
    "/store/regions",
  );
  cachedRegionId = data.regions[0]?.id ?? "";
  return cachedRegionId;
}

interface MedusaProduct {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  collection_id?: string;
  collection?: { id: string; title: string };
  variants?: Array<{
    id: string;
    calculated_price?: { calculated_amount?: number; currency_code?: string };
  }>;
}

/** تحويل منتج Medusa إلى نوع Product الخاص بنا */
function mapProduct(p: MedusaProduct, merchantId: string): Product {
  const variant = p.variants?.[0];
  const amount = variant?.calculated_price?.calculated_amount ?? 0;
  return {
    // نستخدم معرّف الـ variant كمعرّف المنتج — لازم لإنشاء الطلب في Medusa
    id: variant?.id ?? p.id,
    merchantId,
    title: p.title,
    description: p.description,
    imageUrl: p.thumbnail,
    // Medusa v2 يرجع المبلغ بوحدة كبرى (10 = 10.00) — نحوّله لأصغر وحدة (هللة/سنت)
    price: Math.round(amount * 100),
    currency: (variant?.calculated_price?.currency_code ?? "sar").toUpperCase(),
    available: true,
  };
}

/**
 * المتاجر من collections في Medusa.
 * (لاحقاً تُستبدل بوحدة Merchants مخصّصة في المرحلة 1-ب)
 */
export async function fetchMerchants(): Promise<Merchant[]> {
  const data = await storeFetch<{
    collections: Array<{ id: string; title: string }>;
  }>("/store/collections");

  const collections = data.collections ?? [];
  // لو لا توجد collections، نعرض المتجر كمزوّد واحد
  const list = collections.length
    ? collections
    : [{ id: "store", title: "متجر Medusa" }];

  return list.map((c, i) => ({
    id: c.id,
    name: c.title,
    category: "grocery",
    rating: 4.5 + (i % 5) * 0.1,
    isOpen: true,
    deliveryFee: 1000,
    estimatedMinutes: 25 + i * 5,
    logoUrl: `https://picsum.photos/seed/${c.id}/200`,
    coverUrl: `https://picsum.photos/seed/${c.id}c/600/300`,
    address: {
      id: `addr-${c.id}`,
      line1: "الرياض",
      city: "الرياض",
      coordinates: { lat: 24.7136, lng: 46.6753 },
    },
  }));
}

async function storePost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${MEDUSA_CONFIG.baseUrl}${path}`, {
    method: "POST",
    headers: {
      "x-publishable-api-key": MEDUSA_CONFIG.publishableKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Medusa ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

export interface CheckoutLine {
  variantId: string;
  quantity: number;
}

export interface CheckoutResult {
  orderId: string;
  displayId: number;
  total: number;
}

/**
 * إنشاء طلب حقيقي في Medusa (دفع كضيف).
 * يمرّ بالتدفّق الكامل: سلة → عناصر → عنوان → شحن → دفع → إتمام.
 */
export async function checkout(
  lines: CheckoutLine[],
  customer: { email: string; addressLine: string; city: string },
): Promise<CheckoutResult> {
  const regionId = await getDefaultRegionId();

  // 1) إنشاء سلة
  const { cart } = await storePost<{ cart: { id: string } }>("/store/carts", {
    region_id: regionId,
    email: customer.email,
  });
  const cartId = cart.id;

  // 2) إضافة العناصر
  for (const l of lines) {
    await storePost(`/store/carts/${cartId}/line-items`, {
      variant_id: l.variantId,
      quantity: l.quantity,
    });
  }

  // 3) عنوان الشحن
  await storePost(`/store/carts/${cartId}`, {
    shipping_address: {
      first_name: "عميل",
      last_name: "التطبيق",
      address_1: customer.addressLine,
      city: customer.city,
      country_code: "sa",
      postal_code: "00000",
    },
  });

  // 4) اختيار أول خيار شحن متاح
  const { shipping_options } = await storeFetch<{
    shipping_options: Array<{ id: string }>;
  }>(`/store/shipping-options?cart_id=${cartId}`);
  if (shipping_options[0]) {
    await storePost(`/store/carts/${cartId}/shipping-methods`, {
      option_id: shipping_options[0].id,
    });
  }

  // 5) جلسة دفع (المزوّد الافتراضي اليدوي)
  const { payment_collection } = await storePost<{
    payment_collection: { id: string };
  }>("/store/payment-collections", { cart_id: cartId });
  await storePost(
    `/store/payment-collections/${payment_collection.id}/payment-sessions`,
    { provider_id: "pp_system_default" },
  );

  // 6) إتمام الطلب
  const result = await storePost<{
    type: string;
    order?: { id: string; display_id: number; total: number };
  }>(`/store/carts/${cartId}/complete`, {});

  if (result.type !== "order" || !result.order) {
    throw new Error("فشل إتمام الطلب");
  }
  return {
    orderId: result.order.id,
    displayId: result.order.display_id,
    total: Math.round(result.order.total * 100),
  };
}

/** منتجات متجر/مجموعة معيّنة */
export async function fetchProducts(merchantId: string): Promise<Product[]> {
  const regionId = await getDefaultRegionId();
  const collectionParam =
    merchantId && merchantId !== "store" ? `&collection_id=${merchantId}` : "";
  const data = await storeFetch<{ products: MedusaProduct[] }>(
    `/store/products?limit=50&region_id=${regionId}${collectionParam}&fields=*variants.calculated_price`,
  );
  return (data.products ?? []).map((p) => mapProduct(p, merchantId));
}
