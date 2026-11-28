import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import { getSupabaseEnv } from "@/lib/supabase/env";

/**
 * Supabase client ที่ไม่ผูกกับผู้ใช้ (ไม่อ่าน cookie) ใช้อ่านข้อมูลสาธารณะ
 * เช่น เมนู เมล็ดกาแฟ ข้อมูลร้าน ซึ่ง RLS อนุญาตให้ทุกคนอ่านอยู่แล้ว
 * ใช้ในฟังก์ชัน "use cache" ได้ (ฟังก์ชันที่เก็บผลไว้ใช้ซ้ำห้ามอ่าน cookie)
 * คืน null ถ้ายังไม่ได้ตั้งค่า Supabase
 */
export function createPublicClient() {
  const env = getSupabaseEnv();
  if (!env) return null;
  return createClient<Database>(env.url, env.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
