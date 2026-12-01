import type { AppRole } from "@/lib/supabase/database.types";

export type NavItem = {
  href: string;
  label: string;
};

/** ลิงก์หลักบนแถบเมนู (หน้าเมนูกาแฟ/เมล็ดกาแฟจะต้องล็อกอินก่อน ตั้งแต่ Phase 2) */
export const mainNav: NavItem[] = [
  { href: "/", label: "หน้าแรก" },
  { href: "/menu", label: "เมนูกาแฟ" },
  { href: "/beans", label: "เมล็ดกาแฟ" },
];

export const cartLink: NavItem = { href: "/cart", label: "ตะกร้า" };
/** แสดงเฉพาะคนที่ล็อกอินแล้ว */
export const myOrdersLink: NavItem = { href: "/orders", label: "ออร์เดอร์ของฉัน" };
export const loginLink: NavItem = { href: "/login", label: "เข้าสู่ระบบ" };

/** แท็บของแถบหลังร้าน (exact = ไฮไลต์เฉพาะหน้านั้นพอดี ไม่รวมหน้าย่อย) */
export type BackOfficeNavItem = NavItem & { exact?: boolean };

export function backOfficeNav(role: AppRole | undefined): BackOfficeNavItem[] {
  if (role === "admin") {
    return [
      { href: "/admin", label: "สรุป", exact: true },
      { href: "/staff", label: "จอออร์เดอร์" },
      { href: "/admin/menu", label: "เมนู" },
      { href: "/admin/beans", label: "เมล็ดกาแฟ" },
      { href: "/admin/home", label: "หน้าแรกร้าน" },
      { href: "/admin/ratings", label: "คะแนน" },
      { href: "/admin/users", label: "ผู้ใช้" },
    ];
  }
  if (role === "staff") return [{ href: "/staff", label: "จอออร์เดอร์" }];
  return [];
}

/** ลิงก์นี้คือหน้าที่เปิดอยู่หรือไม่ (รวมหน้าย่อย เช่น /menu/123) */
export function isActivePath(href: string, pathname: string | null): boolean {
  if (pathname === null) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
