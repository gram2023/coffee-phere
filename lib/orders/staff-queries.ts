import "server-only";

import { STAFF_ACTIVE_STATUSES } from "@/lib/orders/staff-flow";
import type { OrderItemRow, OrderRow } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

export type StaffOrder = OrderRow & {
  items: OrderItemRow[];
  /** ลิงก์ชั่วคราวสำหรับเปิดดูสลิป (bucket ส่วนตัว) */
  slipUrl: string | null;
  /** เวลาที่แนบสลิป เช่น "14:32" (จัดรูปแบบที่เซิร์ฟเวอร์ ให้ตรงกันทั้งสองฝั่ง) */
  paidTime: string | null;
};

/** ลิงก์ดูสลิปใช้ได้ 1 ชั่วโมง (จอพนักงานโหลดข้อมูลใหม่ทุกครั้งที่มีการเปลี่ยนแปลง และอย่างน้อยทุกนาที) */
const SLIP_URL_SECONDS = 60 * 60;
const MAX_ACTIVE_ORDERS = 100;

function formatTime(value: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Bangkok",
  });
}

/**
 * ออร์เดอร์ที่พนักงานต้องจัดการ (แนบสลิปแล้วจนถึงรอส่งมอบ) เรียงตามเวลาแนบสลิป มาก่อนทำก่อน
 * อ่านด้วยสิทธิ์ของพนักงานที่ล็อกอิน (RLS อนุญาตให้พนักงาน/แอดมินเห็นทุกออร์เดอร์และทุกสลิป)
 */
export async function getStaffOrders(): Promise<StaffOrder[]> {
  const supabase = await createClient();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .in("status", STAFF_ACTIVE_STATUSES)
    .order("paid_at", { ascending: true })
    .limit(MAX_ACTIVE_ORDERS);
  if (error) throw new Error(`โหลดออร์เดอร์ไม่สำเร็จ: ${error.message}`);
  if (orders.length === 0) return [];

  const slipPaths = orders.map((order) => order.slip_path).filter((path): path is string => Boolean(path));
  const [itemsResult, signedResult] = await Promise.all([
    supabase
      .from("order_items")
      .select("*")
      .in(
        "order_id",
        orders.map((order) => order.id),
      )
      .order("item_type", { ascending: false })
      .order("name_snapshot", { ascending: true }),
    slipPaths.length > 0
      ? supabase.storage.from("slips").createSignedUrls(slipPaths, SLIP_URL_SECONDS)
      : null,
  ]);
  if (itemsResult.error) throw new Error(`โหลดรายการในออร์เดอร์ไม่สำเร็จ: ${itemsResult.error.message}`);
  // เปิดสลิปไม่ได้ไม่ใช่เหตุให้ทั้งจอพัง พนักงานยังเห็นออร์เดอร์ (การ์ดจะบอกว่าเปิดสลิปไม่ได้)
  if (signedResult?.error) console.error("[staff] sign slip urls", signedResult.error.message);

  const slipUrls = new Map<string, string>();
  for (const signed of signedResult?.data ?? []) {
    if (signed.path && signed.signedUrl && !signed.error) slipUrls.set(signed.path, signed.signedUrl);
  }

  return orders.map((order) => ({
    ...order,
    items: itemsResult.data.filter((item) => item.order_id === order.id),
    slipUrl: order.slip_path ? (slipUrls.get(order.slip_path) ?? null) : null,
    paidTime: formatTime(order.paid_at),
  }));
}
