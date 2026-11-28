import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "@/lib/supabase/database.types";
import { getSupabaseEnv } from "@/lib/supabase/env";

/**
 * Supabase client ฝั่งเบราว์เซอร์ (ใช้ session จาก cookie เดียวกับฝั่งเซิร์ฟเวอร์)
 * ตอนนี้ใช้อัปโหลดรูปตรงไปที่ Storage ซึ่ง RLS อนุญาตเฉพาะแอดมิน
 * คืน null ถ้ายังไม่ได้ตั้งค่า Supabase
 */
export function createBrowserSupabase() {
  const env = getSupabaseEnv();
  if (!env) return null;
  return createBrowserClient<Database>(env.url, env.publishableKey);
}
