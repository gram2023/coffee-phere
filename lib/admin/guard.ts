import "server-only";

import { createClient } from "@/lib/supabase/server";

export class NotAdminError extends Error {
  constructor() {
    super("ต้องเป็นแอดมินเท่านั้น");
    this.name = "NotAdminError";
  }
}

/**
 * ใช้ต้น Server Action ของแอดมินทุกตัว: เช็กว่าล็อกอินและเป็นแอดมินจริง
 * (ไม่เชื่อว่าหน้าเว็บหรือ proxy กันไว้แล้ว เพราะ Server Action ถูกเรียกตรง ๆ ได้)
 * คืน Supabase client ที่ใช้สิทธิ์ของแอดมินคนนั้น (RLS จะกันซ้ำอีกชั้น)
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) throw new NotAdminError();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  if (profile?.role !== "admin") throw new NotAdminError();

  return supabase;
}
