import "server-only";

import { UUID_PATTERN } from "@/lib/admin/form";
import type { CoffeeBeanRow, MenuItemRow } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

/*
 * ข้อมูลสำหรับหน้าหลังร้าน: อ่านสดทุกครั้ง (ไม่เก็บไว้ใช้ซ้ำ) ด้วยสิทธิ์ของแอดมินที่ล็อกอินอยู่
 * เรียกจากคอมโพเนนต์ที่อยู่หลัง ProtectedPage (roles: admin) เท่านั้น
 */

export async function getAdminMenuItems(): Promise<MenuItemRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(`โหลดเมนูไม่สำเร็จ: ${error.message}`);
  return data;
}

/** null = ไม่พบ (หรือ id ผิดรูปแบบ) */
export async function getAdminMenuItem(id: string): Promise<MenuItemRow | null> {
  if (!UUID_PATTERN.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("menu_items").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`โหลดเมนูไม่สำเร็จ: ${error.message}`);
  return data;
}

/** หมวดที่มีอยู่แล้ว ใช้เป็นตัวเลือกแนะนำในฟอร์ม */
export async function getMenuCategories(): Promise<string[]> {
  const items = await getAdminMenuItems();
  return [...new Set(items.map((item) => item.category))];
}

export async function getAdminBeans(): Promise<CoffeeBeanRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("coffee_beans")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(`โหลดเมล็ดกาแฟไม่สำเร็จ: ${error.message}`);
  return data;
}

export async function getAdminBean(id: string): Promise<CoffeeBeanRow | null> {
  if (!UUID_PATTERN.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("coffee_beans").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`โหลดเมล็ดกาแฟไม่สำเร็จ: ${error.message}`);
  return data;
}
