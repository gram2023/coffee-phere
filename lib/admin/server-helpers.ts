import "server-only";

import { IMAGE_PATH_PATTERN, type AdminFormState } from "@/lib/admin/form";
import { NotAdminError, requireAdmin } from "@/lib/admin/guard";
import type { ImageBucket } from "@/lib/storage";

export type AdminSupabase = Awaited<ReturnType<typeof requireAdmin>>;

export const NOT_ADMIN_STATE: AdminFormState = {
  status: "error",
  message: "ต้องเข้าสู่ระบบด้วยบัญชีแอดมินก่อน",
};

/** เรียก requireAdmin แล้วคืน client หรือ null ถ้าไม่ใช่แอดมิน (error อื่นโยนต่อ) */
export async function adminClientOrNull(): Promise<AdminSupabase | null> {
  try {
    return await requireAdmin();
  } catch (error) {
    if (error instanceof NotAdminError) return null;
    throw error;
  }
}

/** แปลง error จากฐานข้อมูลเป็นข้อความที่แอดมินเข้าใจ (รายละเอียดเก็บใน log) */
export function dbErrorState(action: string, error: { code?: string; message: string }): AdminFormState {
  console.error(`[admin:${action}]`, error.code ?? "no_code", error.message);
  if (error.code === "42501") {
    return { status: "error", message: "ไม่มีสิทธิ์แก้ไขข้อมูลนี้" };
  }
  if (error.code === "23514" || error.code === "22P02") {
    return { status: "error", message: "ข้อมูลบางช่องไม่ถูกต้อง กรุณาตรวจอีกครั้ง" };
  }
  return { status: "error", message: "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" };
}

/** ลบรูปที่ไม่ใช้แล้วออกจาก Storage (ลบไม่สำเร็จแค่บันทึก log ไม่ทำให้การบันทึกล้ม) */
export async function removeImages(
  supabase: AdminSupabase,
  bucket: ImageBucket,
  paths: (string | null | undefined)[],
): Promise<void> {
  const valid = paths.filter((path): path is string => !!path && IMAGE_PATH_PATTERN.test(path));
  if (valid.length === 0) return;
  const { error } = await supabase.storage.from(bucket).remove(valid);
  if (error) console.error(`[admin:remove-image] ${bucket}`, error.message);
}
