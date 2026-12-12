// อัปโหลดรูปจากเบราว์เซอร์ของแอดมินตรงไปที่ Supabase Storage (RLS อนุญาตเฉพาะแอดมิน)
// ย่อรูปในเครื่องก่อนส่ง: ไฟล์เล็กลง อัปโหลดเร็ว และหน้าเว็บของลูกค้าโหลดเร็ว

import type { ImageBucket } from "@/lib/storage";
import { createBrowserSupabase } from "@/lib/supabase/client";

/** ด้านยาวสุดของรูปหลังย่อ (พิกเซล) */
export const MAX_IMAGE_SIDE = 1600;
const MAX_INPUT_BYTES = 25 * 1024 * 1024;
/** ต้องตรงกับ file_size_limit ของ bucket (supabase/migrations/0002) */
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp";

/**
 * uuid v4 แบบสุ่ม
 * crypto.randomUUID ใช้ได้เฉพาะหน้า https หรือ localhost
 * (เปิดผ่าน IP ในวง Wi-Fi จะไม่มี) จึงสร้างเองจาก getRandomValues
 */
export function randomUuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** ย่อรูปให้ด้านยาวไม่เกิน MAX_IMAGE_SIDE แล้วแปลงเป็น WebP เก็บพื้นใส (ถ้าเบราว์เซอร์ทำไม่ได้ใช้ JPEG พื้นสีอ่อน) */
export async function prepareImage(file: File): Promise<{ blob: Blob; ext: "webp" | "jpg" }> {
  if (!file.type.startsWith("image/")) throw new Error("ไฟล์นี้ไม่ใช่รูปภาพ");
  if (file.size > MAX_INPUT_BYTES) throw new Error("ไฟล์ใหญ่เกิน 25 MB กรุณาเลือกรูปที่เล็กกว่านี้");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("เปิดรูปนี้ไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG");
  }

  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  // ย่อด้วยตัวย่อคุณภาพสูงของเบราว์เซอร์ (ค่าตั้งต้นของ canvas คือคุณภาพต่ำ ย่อรูปมือถือ 4000px ทีเดียวแล้วเบลอ)
  // เบราว์เซอร์ที่ไม่รองรับตัวเลือกนี้จะได้รูปเดิม แล้วไปย่อที่ drawImage ด้านล่างแทน
  if (scale < 1) {
    try {
      const resized = await createImageBitmap(bitmap, { resizeWidth: width, resizeHeight: height, resizeQuality: "high" });
      bitmap.close();
      bitmap = resized;
    } catch {
      // ใช้รูปเดิม ย่อด้วย canvas
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("เบราว์เซอร์นี้ย่อรูปไม่ได้");
  context.imageSmoothingQuality = "high";
  // ไม่เติมพื้น: WebP เก็บส่วนโปร่งใสได้ (โลโก้ PNG พื้นใสต้องยังใสบนแถบเมนูสีเข้ม)
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // คุณภาพ 0.9: Next.js บีบอัดซ้ำอีกชั้นตอนแสดงผล ต้นฉบับจึงต้องเหลือรายละเอียดพอ
  const webp = await canvasToBlob(canvas, "image/webp", 0.9);
  if (webp && webp.type === "image/webp") return { blob: webp, ext: "webp" };
  // Safari บางรุ่นแปลงเป็น WebP ไม่ได้ → JPEG ไม่มีส่วนโปร่งใส จึงเติมพื้นสีอ่อนไว้ด้านหลังรูป (ไม่งั้นกลายเป็นสีดำ)
  context.globalCompositeOperation = "destination-over";
  context.fillStyle = "#fffdfb";
  context.fillRect(0, 0, width, height);
  const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.9);
  if (!jpeg) throw new Error("แปลงรูปไม่สำเร็จ ลองใช้รูปอื่น");
  return { blob: jpeg, ext: "jpg" };
}

/** ย่อแล้วอัปโหลด คืน path ของรูปใน bucket */
export async function uploadShopImage(bucket: ImageBucket, file: File): Promise<string> {
  const supabase = createBrowserSupabase();
  if (!supabase) throw new Error("ยังไม่ได้เชื่อม Supabase");

  const { blob, ext } = await prepareImage(file);
  if (blob.size > MAX_UPLOAD_BYTES) throw new Error("รูปใหญ่เกิน 5 MB หลังย่อแล้ว ลองใช้รูปอื่น");

  const path = `${randomUuid()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType: blob.type,
    // ชื่อไฟล์ไม่ซ้ำกันเสมอ จึงให้เบราว์เซอร์เก็บรูปไว้ได้นาน
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    console.error("[upload]", error.message);
    if (/row-level security|unauthorized|not authorized|403/i.test(error.message)) {
      throw new Error("ไม่มีสิทธิ์อัปโหลด ต้องเข้าสู่ระบบด้วยบัญชีแอดมิน");
    }
    throw new Error("อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
  }
  return path;
}

/** ลบรูปที่เพิ่งอัปโหลดแต่ยังไม่ได้บันทึก (เช่น เปลี่ยนใจเลือกรูปอื่น) */
export async function discardUploadedImage(bucket: ImageBucket, path: string): Promise<void> {
  const supabase = createBrowserSupabase();
  if (!supabase) return;
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) console.error("[upload] discard failed", error.message);
}
