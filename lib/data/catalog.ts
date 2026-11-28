import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import type { CoffeeBeanRow, MenuItemRow } from "@/lib/supabase/database.types";
import { createPublicClient } from "@/lib/supabase/public";

/** ป้ายของข้อมูลที่เก็บไว้ใช้ซ้ำ หน้าแอดมินจะสั่ง updateTag(...) หลังแก้ไข */
export const CACHE_TAGS = {
  menuItems: "menu-items",
  coffeeBeans: "coffee-beans",
} as const;

/**
 * เมนูทั้งหมด (รวมที่ปิดขาย เพื่อแสดงว่า "หมด") เรียงตาม sort_order
 * เก็บผลไว้ใช้ซ้ำ ถ้าแก้ในหน้า Supabase ตรง ๆ จะเห็นผลภายในราว 1 นาที
 * ถ้าแก้ผ่านหน้าแอดมิน จะเห็นทันที (updateTag)
 * โยน error ถ้าโหลดไม่สำเร็จ (error จะไม่ถูกเก็บไว้ใช้ซ้ำ)
 */
export async function getMenuItems(): Promise<MenuItemRow[]> {
  "use cache";
  cacheTag(CACHE_TAGS.menuItems);
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(`โหลดเมนูไม่สำเร็จ: ${error.message}`);
  return data;
}

/** เมล็ดกาแฟทั้งหมด เรียงตาม sort_order (กติกาการเก็บผลเหมือน getMenuItems) */
export async function getCoffeeBeans(): Promise<CoffeeBeanRow[]> {
  "use cache";
  cacheTag(CACHE_TAGS.coffeeBeans);
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("coffee_beans")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(`โหลดเมล็ดกาแฟไม่สำเร็จ: ${error.message}`);
  return data;
}
