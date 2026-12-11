// ชนิดข้อมูล ป้ายข้อความ และการแปลง error ของออร์เดอร์ (ใช้ได้ทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์)

import type { FulfillmentType, OrderStatus } from "@/lib/supabase/database.types";

export type PlaceOrderState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string>;
  orderId?: string;
};

export const initialPlaceOrderState: PlaceOrderState = { status: "idle" };

/** ผลของการแนบสลิป / ยกเลิกออร์เดอร์ */
export type OrderActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export const initialOrderActionState: OrderActionState = { status: "idle" };

export const FULFILLMENT_LABELS: Record<FulfillmentType, string> = {
  pickup: "รับที่ร้าน",
  delivery: "จัดส่ง",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "รอชำระเงิน",
  paid: "แนบสลิปแล้ว รอร้านตรวจ",
  accepted: "ร้านรับออร์เดอร์แล้ว",
  preparing: "กำลังทำ",
  ready: "พร้อมรับที่ร้าน",
  delivering: "กำลังจัดส่ง",
  completed: "ได้รับสินค้าแล้ว",
  rejected: "สลิปไม่ถูกต้อง",
  cancelled: "ยกเลิกแล้ว",
};

/** คำอธิบายใต้สถานะในหน้าติดตามออร์เดอร์ */
export const ORDER_STATUS_HINTS: Record<OrderStatus, string> = {
  pending_payment: "ยังไม่ได้แนบสลิป กรุณาชำระเงินและแนบสลิป เพื่อให้ร้านเริ่มทำออร์เดอร์",
  paid: "ร้านกำลังตรวจสลิป ตรวจเสร็จแล้วจะเริ่มทำออร์เดอร์ให้ทันที",
  accepted: "ร้านยืนยันการชำระเงินแล้ว กำลังจะเริ่มทำ",
  preparing: "ร้านกำลังทำออร์เดอร์ของคุณ",
  ready: "มารับที่ร้านได้เลย แสดงเลขออร์เดอร์นี้ที่เคาน์เตอร์",
  delivering: "ออร์เดอร์กำลังเดินทางไปหาคุณ",
  completed: "ขอบคุณที่อุดหนุนร้านเรา",
  rejected: "ร้านตรวจแล้วสลิปไม่ถูกต้อง แนบสลิปใหม่ หรือยกเลิกออร์เดอร์ได้",
  cancelled: "ออร์เดอร์นี้ถูกยกเลิกแล้ว ถ้ายังอยากได้สินค้า สั่งใหม่ได้เลย",
};

/** "29 พ.ย. 2569 14:32" ตามเวลาไทยเสมอ (เซิร์ฟเวอร์อาจตั้งเวลาเป็น UTC) */
export function formatThaiDateTime(value: string): string {
  return new Date(value).toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  });
}

/** สถานะที่ลูกค้ายังจ่าย/แนบสลิป หรือยกเลิกเองได้ (ตรงกับ submit_payment_slip และ cancel_my_order) */
export function isAwaitingPayment(status: OrderStatus): boolean {
  return status === "pending_payment" || status === "rejected";
}

/** แปลง error จากฟังก์ชันในฐานข้อมูล (ดู migrations/0003) เป็นข้อความที่ลูกค้าเข้าใจ */
export function orderErrorMessage(error: { message: string; details?: string | null }): string {
  const name = error.details?.trim();
  switch (error.message) {
    case "NOT_AUTHENTICATED":
      return "กรุณาเข้าสู่ระบบอีกครั้ง แล้วลองสั่งใหม่";
    case "INVALID_ITEMS":
      return "ข้อมูลในตะกร้าไม่ถูกต้อง ลองลบรายการแล้วเพิ่มใหม่อีกครั้ง";
    case "INVALID_CUSTOMER":
      return "ข้อมูลผู้รับไม่ถูกต้อง กรุณาตรวจอีกครั้ง";
    case "DELIVERY_DETAILS_REQUIRED":
      return "การจัดส่งต้องกรอกเบอร์โทรและที่อยู่";
    case "DELIVERY_DISABLED":
      return "ตอนนี้ร้านปิดบริการจัดส่ง กรุณาเลือกรับที่ร้าน";
    case "PAYMENT_NOT_CONFIGURED":
      return "ร้านยังไม่เปิดรับชำระเงินออนไลน์ กรุณาติดต่อร้าน";
    case "ITEM_UNAVAILABLE":
      return name
        ? `“${name}” ปิดขายชั่วคราวหรือไม่มีแบบที่เลือกแล้ว กรุณาลบออกจากตะกร้า`
        : "มีสินค้าบางรายการที่ร้านนำออกแล้ว กรุณาลบรายการนั้นออกจากตะกร้า";
    case "OUT_OF_STOCK":
      return name
        ? `“${name}” เหลือไม่พอตามจำนวนที่สั่ง กรุณาลดจำนวน`
        : "มีสินค้าบางรายการเหลือไม่พอ กรุณาลดจำนวน";
    case "ORDER_NOT_FOUND":
      return "ไม่พบออร์เดอร์นี้";
    case "ORDER_NOT_PENDING":
      return "ออร์เดอร์นี้ไม่ได้อยู่ในสถานะรอชำระเงินแล้ว";
    case "ORDER_NOT_CANCELLED":
      return "ลบได้เฉพาะออร์เดอร์ที่ยกเลิกแล้ว";
    case "INVALID_SLIP":
      return "อัปโหลดสลิปไม่สมบูรณ์ กรุณาเลือกรูปสลิปอีกครั้ง";
    case "ORDER_NOT_READY":
      return "ออร์เดอร์นี้ยังไม่พร้อมส่งมอบ รอร้านแจ้งก่อนนะ";
    case "ORDER_NOT_COMPLETED":
      return "ให้คะแนนได้หลังได้รับสินค้าแล้ว";
    case "INVALID_SCORE":
      return "กรุณาเลือกคะแนน 0 ถึง 10";
    case "ALREADY_RATED":
      return "ออร์เดอร์นี้ให้คะแนนไปแล้ว ขอบคุณมากนะ";
    default:
      return "ทำรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
  }
}
