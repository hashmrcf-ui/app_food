import type { OrderStatus } from "@superapp/types";
import { MEDUSA_CONFIG } from "./config";

// ============================================================
// عميل حالة الطلب المشتركة — يربط المزود/السائق/العميل
// ============================================================

const headers = {
  "x-publishable-api-key": MEDUSA_CONFIG.publishableKey,
  "Content-Type": "application/json",
};

export interface OrderOverride {
  status?: OrderStatus;
  driverId?: string;
}

/** كتابة حالة/سائق الطلب */
export async function updateOrderStatus(
  orderId: string,
  patch: OrderOverride,
): Promise<void> {
  await fetch(`${MEDUSA_CONFIG.baseUrl}/store/order-status/${orderId}`, {
    method: "POST",
    headers,
    body: JSON.stringify(patch),
  });
}

/** قراءة كل تعديلات الحالة دفعة واحدة */
export async function fetchOrderOverrides(): Promise<
  Record<string, OrderOverride>
> {
  try {
    const res = await fetch(`${MEDUSA_CONFIG.baseUrl}/store/order-status`, {
      headers,
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      overrides: Record<string, OrderOverride>;
    };
    return data.overrides ?? {};
  } catch {
    return {};
  }
}
