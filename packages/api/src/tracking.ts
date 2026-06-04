import type { Coordinates } from "@superapp/types";
import { MEDUSA_CONFIG } from "./config";

// ============================================================
// عميل التتبّع المباشر — يتصل بمسار /store/tracking في Medusa
// ============================================================

const headers = {
  "x-publishable-api-key": MEDUSA_CONFIG.publishableKey,
  "Content-Type": "application/json",
};

/** السائق يبثّ موقعه الحالي لطلب معيّن */
export async function pushDriverLocation(
  orderId: string,
  loc: Coordinates,
): Promise<void> {
  await fetch(`${MEDUSA_CONFIG.baseUrl}/store/tracking/${orderId}`, {
    method: "POST",
    headers,
    body: JSON.stringify({ lat: loc.lat, lng: loc.lng }),
  });
}

/** العميل يقرأ آخر موقع للسائق */
export async function fetchDriverLocation(
  orderId: string,
): Promise<Coordinates | null> {
  const res = await fetch(
    `${MEDUSA_CONFIG.baseUrl}/store/tracking/${orderId}`,
    { headers },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    location: { lat: number; lng: number } | null;
  };
  return data.location ? { lat: data.location.lat, lng: data.location.lng } : null;
}
