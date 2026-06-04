import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { loadOrders } from "@superapp/api";
import type { OrderStatus } from "@superapp/types";

// ============================================================
// إشعارات حالة الطلب — تنبيه العميل عند تغيّر حالة أي طلب
// ============================================================

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const STATUS_MSG: Partial<Record<OrderStatus, string>> = {
  accepted: "تم قبول طلبك ✅",
  preparing: "جارٍ تحضير طلبك 👨‍🍳",
  ready: "طلبك جاهز 📦",
  assigned: "تم تعيين سائق لطلبك 🚗",
  on_the_way: "طلبك في الطريق إليك 🛵",
  delivered: "تم توصيل طلبك 🎉",
};

async function notify(title: string, body: string) {
  if (Platform.OS === "web") return; // الإشعارات على الجوال فقط
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: null, // فوري
  });
}

/** يراقب حالات الطلبات ويُشعر عند أي تغيّر */
export function useOrderNotifications() {
  const lastStatuses = useRef<Record<string, OrderStatus>>({});
  const initialized = useRef(false);

  useEffect(() => {
    if (Platform.OS !== "web") {
      Notifications.requestPermissionsAsync().catch(() => {});
    }
    const poll = async () => {
      try {
        const { data } = await loadOrders();
        for (const o of data) {
          const prev = lastStatuses.current[o.id];
          if (initialized.current && prev && prev !== o.status) {
            const msg = STATUS_MSG[o.status];
            if (msg) notify(`طلب #${o.id}`, msg);
          }
          lastStatuses.current[o.id] = o.status;
        }
        initialized.current = true;
      } catch {
        // تجاهل
      }
    };
    poll();
    const id = setInterval(poll, 5000);
    return () => clearInterval(id);
  }, []);
}
