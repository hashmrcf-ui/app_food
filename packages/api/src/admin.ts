import type { Order, OrderStatus } from "@superapp/types";
import { MEDUSA_CONFIG } from "./config";

// ============================================================
// طبقة Admin API — لتطبيقَي المزود والسائق (قراءة الطلبات الحقيقية)
// ملاحظة: في الإنتاج يُفضّل دور مخصّص للمزود بدل أدمن كامل (المرحلة 1-ب)
// ============================================================

let cachedToken: string | null = null;

/** تسجيل دخول الأدمن والحصول على توكن */
export async function adminLogin(
  email = "admin@superapp.local",
  password = "supersecret",
): Promise<string> {
  if (cachedToken) return cachedToken;
  const res = await fetch(`${MEDUSA_CONFIG.baseUrl}/auth/user/emailpass`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`Auth ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { token: string };
  cachedToken = data.token;
  return cachedToken;
}

async function adminFetch<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${MEDUSA_CONFIG.baseUrl}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Admin ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

interface MedusaOrder {
  id: string;
  display_id: number;
  status: string;
  fulfillment_status?: string;
  email?: string;
  currency_code?: string;
  items?: Array<{ id: string; title: string; quantity: number; unit_price: number }>;
  shipping_address?: { address_1?: string; city?: string };
}

/** تحويل حالة Medusa إلى حالتنا */
function mapStatus(o: MedusaOrder): OrderStatus {
  const f = o.fulfillment_status;
  if (o.status === "canceled") return "cancelled";
  if (f === "delivered") return "delivered";
  if (f === "shipped") return "on_the_way";
  if (f === "fulfilled") return "ready";
  if (f === "partially_fulfilled") return "preparing";
  return "pending";
}

function mapOrder(o: MedusaOrder): Order {
  const lines = (o.items ?? []).map((it) => ({
    productId: it.id,
    title: it.title,
    price: Math.round((it.unit_price ?? 0) * 100),
    quantity: it.quantity,
  }));
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  return {
    id: String(o.display_id),
    customerId: o.email ?? "",
    merchantId: "store",
    status: mapStatus(o),
    lines,
    subtotal,
    deliveryFee: 1000,
    total: subtotal + 1000,
    currency: (o.currency_code ?? "sar").toUpperCase(),
    deliveryAddress: {
      id: o.id,
      line1: o.shipping_address?.address_1 ?? "—",
      city: o.shipping_address?.city ?? "—",
      coordinates: { lat: 24.7136, lng: 46.6753 },
    },
    createdAt: new Date().toISOString(),
  };
}

/** جلب الطلبات الحقيقية من Medusa */
export async function fetchAdminOrders(): Promise<Order[]> {
  const token = await adminLogin();
  const data = await adminFetch<{ orders: MedusaOrder[] }>(
    "/admin/orders?limit=50&order=-created_at&fields=id,display_id,status,fulfillment_status,email,currency_code,*items,*shipping_address",
    token,
  );
  return (data.orders ?? []).map(mapOrder);
}
