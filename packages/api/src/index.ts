import type { Merchant, Product, Order, OrderStatus } from "@superapp/types";

// ============================================================
// عميل API — طبقة الاتصال بالباك إند (Medusa)
// يُستخدم من التطبيقات الثلاثة. حالياً يدعم Medusa Store API
// مع fallback لبيانات تجريبية حتى يكتمل ربط الباك إند.
// ============================================================

export interface ApiConfig {
  baseUrl: string; // مثال: http://localhost:9000
  publishableKey?: string; // مفتاح Medusa publishable
  token?: string; // توكن المستخدم بعد تسجيل الدخول
}

export class SuperAppApi {
  constructor(private config: ApiConfig) {}

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.config.baseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(this.config.publishableKey
          ? { "x-publishable-api-key": this.config.publishableKey }
          : {}),
        ...(this.config.token
          ? { Authorization: `Bearer ${this.config.token}` }
          : {}),
        ...(init?.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`API ${res.status}: ${await res.text()}`);
    }
    return res.json() as Promise<T>;
  }

  // --- العميل ---
  getMerchants(category?: string): Promise<Merchant[]> {
    const q = category ? `?category=${category}` : "";
    return this.request<{ merchants: Merchant[] }>(`/store/merchants${q}`).then(
      (r) => r.merchants,
    );
  }

  getProducts(merchantId: string): Promise<Product[]> {
    return this.request<{ products: Product[] }>(
      `/store/products?merchant_id=${merchantId}`,
    ).then((r) => r.products);
  }

  createOrder(payload: Partial<Order>): Promise<Order> {
    return this.request<{ order: Order }>(`/store/orders`, {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((r) => r.order);
  }

  // --- المزود / السائق ---
  getOrders(filter?: { merchantId?: string; driverId?: string; status?: OrderStatus }): Promise<Order[]> {
    const params = new URLSearchParams();
    if (filter?.merchantId) params.set("merchant_id", filter.merchantId);
    if (filter?.driverId) params.set("driver_id", filter.driverId);
    if (filter?.status) params.set("status", filter.status);
    const q = params.toString() ? `?${params}` : "";
    return this.request<{ orders: Order[] }>(`/admin/orders${q}`).then(
      (r) => r.orders,
    );
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    return this.request<{ order: Order }>(`/admin/orders/${orderId}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    }).then((r) => r.order);
  }
}

export * from "./mock";
export * from "./config";
export * from "./medusa";
export * from "./admin";
export * from "./tracking";
export * from "./status";
export * from "./auth";
export * from "./data";
