import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import {
  DEFAULT_SHOP_INFO,
  galleryPhotoFromRow,
  reviewFromRow,
  shopInfoFromRow,
  type GalleryPhoto,
  type ShopInfo,
  type ShopReview,
} from "@/lib/shop-data";
import { createPublicClient } from "@/lib/supabase/public";

/** ป้ายของข้อมูลที่เก็บไว้ใช้ซ้ำ หน้าแอดมินจะสั่ง updateTag(...) หลังแก้ไข */
export const SHOP_CACHE_TAGS = {
  shopInfo: "shop-info",
  galleryImages: "gallery-images",
  shopReviews: "shop-reviews",
} as const;

/*
 * หลักการ: ฟังก์ชัน "use cache" ด้านล่างโยน error ถ้าโหลดไม่สำเร็จ (error ไม่ถูกเก็บไว้ใช้ซ้ำ)
 * ส่วนฟังก์ชันที่ export ออกไปจะจับ error แล้วคืนค่าสำรอง หน้าแรกจะได้ไม่พังทั้งหน้า
 */

async function fetchShopInfo(): Promise<ShopInfo> {
  "use cache";
  cacheTag(SHOP_CACHE_TAGS.shopInfo);
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_SHOP_INFO;
  const { data, error } = await supabase.from("shop_info").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(`โหลดข้อมูลร้านไม่สำเร็จ: ${error.message}`);
  return data ? shopInfoFromRow(data) : DEFAULT_SHOP_INFO;
}

async function fetchGalleryPhotos(): Promise<GalleryPhoto[]> {
  "use cache";
  cacheTag(SHOP_CACHE_TAGS.galleryImages);
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("gallery_images")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(`โหลดรูปบรรยากาศไม่สำเร็จ: ${error.message}`);
  return data.flatMap((row) => galleryPhotoFromRow(row) ?? []);
}

async function fetchShopReviews(): Promise<ShopReview[]> {
  "use cache";
  cacheTag(SHOP_CACHE_TAGS.shopReviews);
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];
  // RLS ให้คนทั่วไปเห็นเฉพาะรีวิวที่ is_visible = true อยู่แล้ว
  const { data, error } = await supabase
    .from("shop_reviews")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`โหลดรีวิวไม่สำเร็จ: ${error.message}`);
  return data.map(reviewFromRow);
}

/** ข้อมูลร้าน (โหลดไม่สำเร็จ = ใช้ค่าเริ่มต้น) */
export async function getShopInfo(): Promise<ShopInfo> {
  try {
    return await fetchShopInfo();
  } catch (error) {
    console.error(error);
    return DEFAULT_SHOP_INFO;
  }
}

/** รูปบรรยากาศ (ว่าง = หน้าแรกใช้ภาพวาดแทน) */
export async function getGalleryPhotos(): Promise<GalleryPhoto[]> {
  try {
    return await fetchGalleryPhotos();
  } catch (error) {
    console.error(error);
    return [];
  }
}

/** รีวิวที่เปิดแสดง (โหลดไม่สำเร็จ = ไม่แสดงส่วนรีวิว) */
export async function getShopReviews(): Promise<ShopReview[]> {
  try {
    return await fetchShopReviews();
  } catch (error) {
    console.error(error);
    return [];
  }
}
