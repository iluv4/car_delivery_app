import { cookies } from "next/headers";

// 단순화된 역할 세션 (데모용). 운영에서는 Supabase Auth 로 대체.
export type Role = "admin" | "driver";

const ROLE_COOKIE = "cpd_role";
const DRIVER_COOKIE = "cpd_driver";

export function getRole(): Role | null {
  const v = cookies().get(ROLE_COOKIE)?.value;
  return v === "admin" || v === "driver" ? v : null;
}

export function getDriverId(): string | null {
  return cookies().get(DRIVER_COOKIE)?.value ?? null;
}

export function setAdminSession() {
  cookies().set(ROLE_COOKIE, "admin", { httpOnly: true, sameSite: "lax", path: "/" });
  cookies().delete(DRIVER_COOKIE);
}

export function setDriverSession(driverId: string) {
  cookies().set(ROLE_COOKIE, "driver", { httpOnly: true, sameSite: "lax", path: "/" });
  cookies().set(DRIVER_COOKIE, driverId, { httpOnly: true, sameSite: "lax", path: "/" });
}

export function clearSession() {
  cookies().delete(ROLE_COOKIE);
  cookies().delete(DRIVER_COOKIE);
}
