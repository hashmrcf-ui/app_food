import { MEDUSA_CONFIG } from "./config";
import { adminLogin } from "./admin";

// ============================================================
// المصادقة — عملاء المتجر (customer) + المزود/السائق (admin)
// ============================================================

const baseHeaders = {
  "x-publishable-api-key": MEDUSA_CONFIG.publishableKey,
  "Content-Type": "application/json",
};

export interface AuthUser {
  token: string;
  email: string;
  role: "customer" | "merchant" | "driver";
}

/** تسجيل دخول عميل المتجر */
export async function customerLogin(
  email: string,
  password: string,
): Promise<AuthUser> {
  const res = await fetch(
    `${MEDUSA_CONFIG.baseUrl}/auth/customer/emailpass`,
    { method: "POST", headers: baseHeaders, body: JSON.stringify({ email, password }) },
  );
  if (!res.ok) throw new Error("بيانات الدخول غير صحيحة");
  const data = (await res.json()) as { token: string };
  return { token: data.token, email, role: "customer" };
}

/** تسجيل عميل جديد */
export async function customerRegister(
  email: string,
  password: string,
  firstName: string,
): Promise<AuthUser> {
  const reg = await fetch(
    `${MEDUSA_CONFIG.baseUrl}/auth/customer/emailpass/register`,
    { method: "POST", headers: baseHeaders, body: JSON.stringify({ email, password }) },
  );
  if (!reg.ok) throw new Error("تعذّر التسجيل — قد يكون البريد مستخدماً");
  const { token } = (await reg.json()) as { token: string };

  await fetch(`${MEDUSA_CONFIG.baseUrl}/store/customers`, {
    method: "POST",
    headers: { ...baseHeaders, Authorization: `Bearer ${token}` },
    body: JSON.stringify({ email, first_name: firstName }),
  });
  return customerLogin(email, password);
}

/** تسجيل دخول المزود/السائق (عبر admin حالياً) */
export async function staffLogin(
  role: "merchant" | "driver",
  email: string,
  password: string,
): Promise<AuthUser> {
  const token = await adminLogin(email, password);
  return { token, email, role };
}
