import type { AppRole } from "@/lib/supabase/database.types";

/**
 * กฎว่าหน้าไหนใครเข้าได้ ใช้ทั้งใน proxy.ts และในหน้าเว็บ
 * - roles ว่าง = ลูกค้าที่ล็อกอินแล้วทุกคน
 * เรียงจากเจาะจงมากไปน้อย (ตัวแรกที่ตรงจะถูกใช้)
 */
const PROTECTED_ROUTES: { prefix: string; roles?: AppRole[] }[] = [
  { prefix: "/admin", roles: ["admin"] },
  { prefix: "/staff", roles: ["staff", "admin"] },
  { prefix: "/menu" },
  { prefix: "/beans" },
  { prefix: "/cart" },
  { prefix: "/checkout" },
  { prefix: "/orders" },
];

/** หน้าสำหรับคนที่ยังไม่ล็อกอิน ถ้าล็อกอินแล้วจะถูกพาไปหน้าอื่น */
const GUEST_ONLY_ROUTES = ["/login", "/register"];

export type RouteAccess =
  | { kind: "public" }
  | { kind: "guest-only" }
  | { kind: "signed-in"; roles?: AppRole[] };

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function getRouteAccess(pathname: string): RouteAccess {
  if (GUEST_ONLY_ROUTES.some((prefix) => matchesPrefix(pathname, prefix))) {
    return { kind: "guest-only" };
  }
  const rule = PROTECTED_ROUTES.find((route) => matchesPrefix(pathname, route.prefix));
  if (rule) return { kind: "signed-in", roles: rule.roles };
  return { kind: "public" };
}

/**
 * ตรวจค่า ?next= ก่อนใช้ redirect กันการพาผู้ใช้ไปเว็บอื่น (open redirect)
 * รับเฉพาะ path ภายในเว็บ เช่น "/menu" ไม่รับ "https://..." หรือ "//evil.com"
 */
export function safeNextPath(value: string | null | undefined, fallback = "/"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  if (GUEST_ONLY_ROUTES.some((prefix) => matchesPrefix(value.split("?")[0], prefix))) {
    return fallback;
  }
  return value;
}

/**
 * หน้าที่จะไปหลังล็อกอิน: ถ้าไม่ได้ขอหน้าไหนไว้ (next = "/") แอดมินไปหลังร้าน พนักงานไปจอออร์เดอร์
 * ถ้าขอหน้าไว้ (เช่น กดลิงก์ /admin/menu มาก่อนล็อกอิน) พากลับหน้านั้นตามเดิม
 */
export function pathAfterLogin(next: string, role: AppRole | null | undefined): string {
  if (next !== "/") return next;
  if (role === "admin") return "/admin";
  if (role === "staff") return "/staff";
  return next;
}

/** ลิงก์หน้าเข้าสู่ระบบ พร้อมจำหน้าที่จะกลับไปหลังล็อกอิน */
export function loginPath(returnTo: string): string {
  return returnTo === "/" ? "/login" : `/login?next=${encodeURIComponent(returnTo)}`;
}
