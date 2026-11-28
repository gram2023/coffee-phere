import "server-only";

import { UUID_PATTERN } from "@/lib/admin/form";
import type {
  CoffeeBeanRow,
  GalleryImageRow,
  MenuItemRow,
  ShopInfoRow,
  ShopSettingsRow,
  ShopReviewRow,
} from "@/lib/supabase/database.types";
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

/** ข้อมูลร้านแถวเดียว (null = ยังไม่มีในฐานข้อมูล) */
export async function getAdminShopInfo(): Promise<ShopInfoRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("shop_info").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(`โหลดข้อมูลร้านไม่สำเร็จ: ${error.message}`);
  return data;
}

export async function getAdminGallery(): Promise<GalleryImageRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("gallery_images")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(`โหลดรูปบรรยากาศไม่สำเร็จ: ${error.message}`);
  return data;
}

/** รีวิวทั้งหมด รวมที่ซ่อนอยู่ (RLS ให้แอดมินเห็นทั้งหมด) */
export async function getAdminReviews(): Promise<ShopReviewRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("shop_reviews")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`โหลดรีวิวไม่สำเร็จ: ${error.message}`);
  return data;
}

export async function getAdminReview(id: string): Promise<ShopReviewRow | null> {
  if (!UUID_PATTERN.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("shop_reviews").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`โหลดรีวิวไม่สำเร็จ: ${error.message}`);
  return data;
}

/** การตั้งค่าชำระเงินและจัดส่ง (null = ยังไม่ได้รัน migration 0003) */
export async function getAdminShopSettings(): Promise<ShopSettingsRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("shop_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(`โหลดการตั้งค่าชำระเงินไม่สำเร็จ: ${error.message}`);
  return data;
}
