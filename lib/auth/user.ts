import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { loginPath } from "@/lib/auth/routes";
import type { AppRole } from "@/lib/supabase/database.types";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  role: AppRole;
};

/**
 * ผู้ใช้ที่ล็อกอินอยู่ (null = ยังไม่ล็อกอิน)
 * cache() ทำให้เรียกหลายที่ใน request เดียวกันแต่ยิงไป Supabase แค่ครั้งเดียว
 * อ่าน cookie จึงต้องเรียกจากคอมโพเนนต์ที่อยู่ใน <Suspense> เท่านั้น
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", claims.sub)
    .maybeSingle();

  const email = typeof claims.email === "string" ? claims.email : "";
  return {
    id: claims.sub,
    email,
    name: profile?.full_name?.trim() || email.split("@")[0] || "สมาชิก",
    role: profile?.role ?? "customer",
  };
});

/**
 * ใช้ในหน้าที่ต้องล็อกอิน: ยังไม่ล็อกอิน → ไปหน้า login, สิทธิ์ไม่พอ → /no-access
 * (เช็กซ้ำกับ proxy.ts เผื่อ proxy ถูกข้ามหรือแก้ matcher ผิด)
 */
export async function requireUser(options: {
  returnTo: string;
  roles?: AppRole[];
}): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(loginPath(options.returnTo));
  if (options.roles && !options.roles.includes(user.role)) redirect("/no-access");
  return user;
}
