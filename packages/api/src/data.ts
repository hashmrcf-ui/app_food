import type { Merchant, Product, Order } from "@superapp/types";
import { USE_REAL_BACKEND } from "./config";
import { fetchMerchants, fetchProducts } from "./medusa";
import { fetchAdminOrders } from "./admin";
import { fetchOrderOverrides } from "./status";
import { mockMerchants, mockProducts, mockOrders } from "./mock";

// ============================================================
// طبقة بيانات موحّدة — تختار الباك إند الحقيقي أو mock تلقائياً
// مع رجوع آمن للـ mock عند فشل الاتصال
// ============================================================

export async function loadMerchants(): Promise<{
  data: Merchant[];
  source: "backend" | "mock";
}> {
  if (USE_REAL_BACKEND) {
    try {
      const data = await fetchMerchants();
      if (data.length) return { data, source: "backend" };
    } catch (e) {
      console.warn("[api] backend merchants failed, falling back to mock:", e);
    }
  }
  return { data: mockMerchants, source: "mock" };
}

export async function loadProducts(merchantId: string): Promise<{
  data: Product[];
  source: "backend" | "mock";
}> {
  if (USE_REAL_BACKEND) {
    try {
      const data = await fetchProducts(merchantId);
      if (data.length) return { data, source: "backend" };
    } catch (e) {
      console.warn("[api] backend products failed, falling back to mock:", e);
    }
  }
  return { data: mockProducts[merchantId] ?? [], source: "mock" };
}

export async function loadOrders(): Promise<{
  data: Order[];
  source: "backend" | "mock";
}> {
  if (USE_REAL_BACKEND) {
    try {
      const [data, overrides] = await Promise.all([
        fetchAdminOrders(),
        fetchOrderOverrides(),
      ]);
      // دمج تعديلات الحالة/السائق التي كتبها المزود أو السائق
      const merged = data.map((o) => {
        const ov = overrides[o.id];
        return ov
          ? { ...o, status: ov.status ?? o.status, driverId: ov.driverId ?? o.driverId }
          : o;
      });
      return { data: merged, source: "backend" };
    } catch (e) {
      console.warn("[api] backend orders failed, falling back to mock:", e);
    }
  }
  return { data: mockOrders, source: "mock" };
}
