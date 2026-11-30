// อัปโหลดสลิปจากเบราว์เซอร์ของลูกค้าตรงไปที่ bucket "slips" (ส่วนตัว ไม่มีลิงก์สาธารณะ)
// RLS อนุญาตเฉพาะโฟลเดอร์ <user_id>/<order_id>/ ของออร์เดอร์ตัวเองที่ยังรอชำระ (ดู migrations/0003)
// ย่อรูปก่อนส่งด้วยตัวเดียวกับรูปสินค้า: ไฟล์เล็กลง อัปโหลดเร็ว แต่ยังอ่านตัวหนังสือในสลิปได้

import { prepareImage, randomUuid } from "@/lib/admin/image-upload";
import { createBrowserSupabase } from "@/lib/supabase/client";

/** ต้องตรงกับ file_size_limit ของ bucket slips */
const MAX_SLIP_BYTES = 5 * 1024 * 1024;

/** ย่อแล้วอัปโหลดสลิป คืน path ของไฟล์ใน bucket */
export async function uploadPaymentSlip(userId: string, orderId: string, file: File): Promise<string> {
  const supabase = createBrowserSupabase();
  if (!supabase) throw new Error("ยังไม่ได้เชื่อม Supabase");

  const { blob, ext } = await prepareImage(file);
  if (blob.size > MAX_SLIP_BYTES) throw new Error("รูปสลิปใหญ่เกิน 5 MB หลังย่อแล้ว ลองใช้รูปอื่น");

  const path = `${userId}/${orderId}/${randomUuid()}.${ext}`;
  const { error } = await supabase.storage.from("slips").upload(path, blob, {
    contentType: blob.type,
    upsert: false,
  });
  if (error) {
    console.error("[slip] upload", error.message);
    if (/row-level security|unauthorized|not authorized|403/i.test(error.message)) {
      throw new Error("แนบสลิปไม่ได้ ออร์เดอร์นี้อาจแนบสลิปหรือถูกยกเลิกไปแล้ว ลองรีเฟรชหน้านี้");
    }
    throw new Error("อัปโหลดสลิปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
  }
  return path;
}
