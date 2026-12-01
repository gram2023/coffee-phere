"use server";

import { refresh } from "next/cache";

import { readText, UUID_PATTERN, type AdminFormState } from "@/lib/admin/form";
import { adminClientOrNull, dbErrorState, NOT_ADMIN_STATE } from "@/lib/admin/server-helpers";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { AppRole } from "@/lib/supabase/database.types";

const ROLES = Object.keys(ROLE_LABELS) as AppRole[];

/**
 * เปลี่ยนสิทธิ์ผู้ใช้ (ฐานข้อมูลกันอีกชั้น: policy "profiles: admin update all" + trigger protect_profile_columns)
 * ห้ามเปลี่ยนของตัวเอง กันแอดมินลดสิทธิ์ตัวเองแล้วไม่เหลือใครเข้าหลังร้านได้
 */
export async function setUserRole(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const id = readText(formData, "id");
  const role = readText(formData, "role") as AppRole;
  if (!UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบผู้ใช้นี้" };
  if (!ROLES.includes(role)) return { status: "error", message: "กรุณาเลือกสิทธิ์ใหม่" };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { data: claims } = await supabase.auth.getClaims();
  if (claims?.claims?.sub === id) {
    return { status: "error", message: "เปลี่ยนสิทธิ์ของตัวเองไม่ได้ ให้แอดมินคนอื่นเปลี่ยนให้" };
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", id)
    .select("email")
    .maybeSingle();
  if (error) return dbErrorState("user-role", error);
  if (!data) return { status: "error", message: "ไม่พบผู้ใช้นี้" };

  refresh();
  return { status: "success", message: `${data.email} เป็น${ROLE_LABELS[role]}แล้ว` };
}
