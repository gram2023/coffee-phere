"use server";

import { refresh } from "next/cache";

import type { OrderActionState } from "@/lib/orders/form";
import { MAX_REJECT_REASON, staffErrorMessage } from "@/lib/orders/staff-flow";
import type { OrderStatus } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NEXT_STATUSES: OrderStatus[] = ["accepted", "rejected", "preparing", "ready", "delivering", "completed"];

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/**
 * เช็กว่าล็อกอินและเป็นพนักงานหรือแอดมินจริง
 * (Server Action ถูกเรียกตรง ๆ ได้ จึงไม่เชื่อว่าหน้าเว็บกันไว้แล้ว ฐานข้อมูลก็เช็กซ้ำอีกชั้น)
 */
async function staffClient() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  return profile?.role === "staff" || profile?.role === "admin" ? supabase : null;
}

/** เปลี่ยนสถานะออร์เดอร์จากจอพนักงาน (ลำดับที่อนุญาตอยู่ใน staff_set_order_status) */
export async function setOrderStatus(
  _prev: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const orderId = text(formData, "order_id");
  const next = text(formData, "next") as OrderStatus;
  if (!UUID.test(orderId) || !NEXT_STATUSES.includes(next)) {
    return { status: "error", message: staffErrorMessage({ message: "ORDER_NOT_FOUND" }) };
  }

  const reason = next === "rejected" ? text(formData, "reason") : "";
  if (next === "rejected" && !reason) {
    return { status: "error", message: staffErrorMessage({ message: "REASON_REQUIRED" }) };
  }
  if (reason.length > MAX_REJECT_REASON) {
    return { status: "error", message: `เหตุผลยาวเกิน ${MAX_REJECT_REASON} ตัวอักษร` };
  }

  const supabase = await staffClient();
  if (!supabase) return { status: "error", message: staffErrorMessage({ message: "NOT_AUTHORIZED" }) };

  const { error } = await supabase.rpc("staff_set_order_status", {
    p_order_id: orderId,
    p_next: next,
    p_reason: reason || null,
  });
  // สำเร็จหรือไม่ก็โหลดจอใหม่ (ถ้าคนอื่นเปลี่ยนไปก่อน จอจะได้ตรงกับความจริง)
  refresh();
  if (error) {
    console.error("[staff:set-status]", error.message);
    return { status: "error", message: staffErrorMessage(error) };
  }
  return { status: "success" };
}
