import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { loadOrders, updateOrderStatus } from "@superapp/api";
import type { Order, OrderStatus } from "@superapp/types";

// مخزن طلبات السائق — يقرأ الطلبات الحقيقية من Medusa ويدير دورة التوصيل
// لاحقاً: يُربط بـ Realtime لبث موقع السائق المباشر
interface DriverStore {
  orders: Order[];
  loading: boolean;
  source: "backend" | "mock";
  refresh: () => void;
  accept: (orderId: string) => void;
  advance: (orderId: string) => void;
  myDriverId: string;
}

const DELIVERY_FLOW: OrderStatus[] = [
  "assigned",
  "picked_up",
  "on_the_way",
  "delivered",
];

const Ctx = createContext<DriverStore | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const myDriverId = "d1";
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

  const accept = useCallback(
    (orderId: string) => {
      // تعيين السائق + الحالة في الباك إند
      updateOrderStatus(orderId, { status: "assigned", driverId: myDriverId }).catch(
        () => {},
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: "assigned", driverId: myDriverId } : o,
        ),
      );
    },
    [myDriverId],
  );

  const advance = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = DELIVERY_FLOW.indexOf(o.status);
        const next =
          idx >= 0 && idx < DELIVERY_FLOW.length - 1 ? DELIVERY_FLOW[idx + 1] : o.status;
        updateOrderStatus(orderId, { status: next }).catch(() => {});
        return { ...o, status: next };
      }),
    );
  }, []);

  return (
    <Ctx.Provider value={{ orders, loading, source, refresh, accept, advance, myDriverId }}>
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used within StoreProvider");
  return c;
}

export const DELIVERY_NEXT_LABEL: Record<OrderStatus, string> = {
  assigned: "وصلت للمطعم — استلمت الطلب",
  picked_up: "انطلقت للعميل",
  on_the_way: "تم التسليم",
  delivered: "—",
  pending: "—",
  accepted: "—",
  preparing: "—",
  ready: "—",
  cancelled: "—",
};
