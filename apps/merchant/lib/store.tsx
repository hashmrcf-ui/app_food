import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { loadOrders, updateOrderStatus } from "@superapp/api";
import type { Order, OrderStatus } from "@superapp/types";

// مخزن طلبات المزود — يقرأ الطلبات الحقيقية من Medusa Admin API
interface MerchantStore {
  orders: Order[];
  loading: boolean;
  source: "backend" | "mock";
  refresh: () => void;
  advance: (orderId: string) => void;
  setStatus: (orderId: string, status: OrderStatus) => void;
}

// التسلسل الطبيعي لحالة الطلب من جهة المزود
const FLOW: OrderStatus[] = ["pending", "accepted", "preparing", "ready"];

const Ctx = createContext<MerchantStore | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<"backend" | "mock">("mock");

  const refresh = useCallback(() => {
    setLoading(true);
    loadOrders()
      .then(({ data, source }) => {
        setOrders(data);
        setSource(source);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
  }, []);

  const advance = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = FLOW.indexOf(o.status);
        const next = idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : o.status;
        // كتابة الحالة الجديدة للباك إند ليراها العميل والسائق
        updateOrderStatus(orderId, { status: next }).catch(() => {});
        return { ...o, status: next };
      }),
    );
  }, []);

  return (
    <Ctx.Provider value={{ orders, loading, source, refresh, advance, setStatus }}>
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used within StoreProvider");
  return c;
}

export const NEXT_LABEL: Record<OrderStatus, string> = {
  pending: "قبول الطلب",
  accepted: "بدء التحضير",
  preparing: "جاهز للاستلام",
  ready: "بانتظار السائق",
  assigned: "—",
  picked_up: "—",
  on_the_way: "—",
  delivered: "—",
  cancelled: "—",
};
