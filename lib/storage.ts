import { getSupabaseEnv } from "@/lib/supabase/env";

/** ที่เก็บรูปใน Supabase Storage (ดู supabase/migrations/0002) */
export type ImageBucket = "menu" | "beans" | "gallery";

/**
 * ลิงก์เปิดรูปจาก path ที่เก็บในฐานข้อมูล
 * (ใน next.config.ts อนุญาตให้ next/image ย่อรูปจากที่อยู่นี้แล้ว)
 * คืน null ถ้าไม่มีรูปหรือยังไม่ได้ตั้งค่า Supabase
 */
export function publicImageUrl(bucket: ImageBucket, path: string | null): string | null {
  const env = getSupabaseEnv();
  if (!env || !path) return null;
  const safePath = path.split("/").map(encodeURIComponent).join("/");
  return `${env.url.replace(/\/+$/, "")}/storage/v1/object/public/${bucket}/${safePath}`;
}
