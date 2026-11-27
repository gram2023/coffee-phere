import type { AppRole } from "@/lib/supabase/database.types";
import type { NavItem } from "@/lib/site-nav";

export type { AppRole };

export const ROLE_LABELS: Record<AppRole, string> = {
  customer: "ลูกค้า",
  staff: "พนักงาน",
  admin: "แอดมิน",
};

/** ข้อมูลผู้ใช้แบบย่อที่ส่งให้คอมโพเนนต์ฝั่งเบราว์เซอร์ (ไม่มีอีเมลหรือ id) */
export type NavUser = {
  name: string;
  role: AppRole;
};

/** ลิงก์หลังร้านตามสิทธิ์ (แอดมินจะมีลิงก์ไปจอพนักงานในหน้าแอดมินเอง) */
export function backOfficeLink(role: AppRole): NavItem | null {
  if (role === "admin") return { href: "/admin", label: "หลังร้าน" };
  if (role === "staff") return { href: "/staff", label: "จอออร์เดอร์" };
  return null;
}
