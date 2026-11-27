import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import type { Database } from "@/lib/supabase/database.types";
import { getSupabaseEnv } from "@/lib/supabase/env";

export class SupabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "ยังไม่ได้ตั้งค่า Supabase: ใส่ NEXT_PUBLIC_SUPABASE_URL และ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ใน .env.local (ดู supabase/SETUP.md)",
    );
    this.name = "SupabaseNotConfiguredError";
  }
}

/**
 * Supabase client ฝั่งเซิร์ฟเวอร์ (Server Component, Server Action, Route Handler)
 * ต้องสร้างใหม่ทุกครั้งที่ใช้ ห้ามเก็บไว้ในตัวแปรกลางเพื่อใช้ข้าม request
 */
export async function createClient() {
  const env = getSupabaseEnv();
  if (!env) throw new SupabaseNotConfiguredError();

  const cookieStore = await cookies();

  return createServerClient<Database>(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // ถูกเรียกจาก Server Component ซึ่งตั้ง cookie ไม่ได้ ไม่เป็นไร
          // เพราะ proxy.ts ต่ออายุ session ให้ก่อนทุก request แล้ว
        }
      },
    },
  });
}
