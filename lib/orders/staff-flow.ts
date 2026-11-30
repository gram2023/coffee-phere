// ขั้นตอนงานของพนักงาน: คอลัมน์บนจอ ปุ่มเปลี่ยนสถานะ และเหตุผลปฏิเสธสลิป
// ใช้ได้ทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์ ลำดับสถานะต้องตรงกับ staff_set_order_status (migrations/0004)

import type { FulfillmentType, OrderStatus } from "@/lib/supabase/database.types";

export type StaffColumnId = "review" | "making" | "handoff";

export const STAFF_COLUMNS: { id: StaffColumnId; title: string; statuses: OrderStatus[]; empty: string }[] = [
  { id: "review", title: "รอตรวจสลิป", statuses: ["paid"], empty: "ยังไม่มีสลิปรอตรวจ" },
  { id: "making", title: "กำลังทำ", statuses: ["accepted", "preparing"], empty: "ไม่มีออร์เดอร์ที่กำลังทำ" },
  { id: "handoff", title: "พร้อมรับ / กำลังส่ง", statuses: ["ready", "delivering"], empty: "ไม่มีออร์เดอร์รอส่งมอบ" },
];

/** ทุกสถานะที่แสดงบนจอพนักงาน */
export const STAFF_ACTIVE_STATUSES: OrderStatus[] = STAFF_COLUMNS.flatMap((column) => column.statuses);

/** ป้ายสถานะบนการ์ด (มุมมองของพนักงาน) */
export const STAFF_STATUS_LABELS: Partial<Record<OrderStatus, string>> = {
  paid: "รอตรวจสลิป",
  accepted: "รับแล้ว รอเริ่มทำ",
  preparing: "กำลังทำ",
  ready: "รอลูกค้ามารับ",
  delivering: "กำลังจัดส่ง",
};

export type StaffAction = { next: OrderStatus; label: string };

/** ปุ่มหลักของการ์ดในแต่ละสถานะ (ปฏิเสธสลิปแยกเป็นหน้าต่างของตัวเอง) */
export function primaryStaffAction(status: OrderStatus, fulfillment: FulfillmentType): StaffAction | null {
  switch (status) {
    case "paid":
      return { next: "accepted", label: "สลิปถูกต้อง รับออร์เดอร์" };
    case "accepted":
      return { next: "preparing", label: "เริ่มทำ" };
    case "preparing":
      return fulfillment === "pickup"
        ? { next: "ready", label: "ทำเสร็จ พร้อมให้รับ" }
        : { next: "delivering", label: "ทำเสร็จ ส่งออก" };
    case "ready":
    case "delivering":
      return { next: "completed", label: "ส่งมอบแล้ว" };
    default:
      return null;
  }
}

/** เหตุผลสำเร็จรูปตอนปฏิเสธสลิป (ลูกค้าจะเห็นข้อความนี้) */
export const REJECT_REASONS = [
  "ยอดเงินไม่ตรงกับออร์เดอร์",
  "ยังไม่พบเงินเข้าบัญชีร้าน",
  "รูปไม่ใช่สลิป หรืออ่านไม่ออก",
] as const;

export const MAX_REJECT_REASON = 200;

/** แปลง error จาก staff_set_order_status เป็นข้อความสำหรับพนักงาน */
export function staffErrorMessage(error: { message: string }): string {
  switch (error.message) {
    case "NOT_AUTHORIZED":
      return "บัญชีนี้ไม่มีสิทธิ์พนักงาน กรุณาเข้าสู่ระบบใหม่";
    case "ORDER_NOT_FOUND":
      return "ไม่พบออร์เดอร์นี้";
    case "INVALID_TRANSITION":
      return "ออร์เดอร์นี้ถูกเปลี่ยนสถานะไปแล้ว (อาจมีคนอื่นกดก่อน) หน้าจอจะอัปเดตให้";
    case "REASON_REQUIRED":
      return "กรุณาเลือกหรือพิมพ์เหตุผลที่ปฏิเสธสลิป";
    default:
      return "เปลี่ยนสถานะไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
  }
}
