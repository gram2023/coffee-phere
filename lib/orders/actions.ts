"use server";

import { refresh } from "next/cache";

import { MAX_CART_LINES } from "@/lib/cart";
import {
  orderErrorMessage,
  type OrderActionState,
  type PlaceOrderState,
} from "@/lib/orders/form";
import type { FulfillmentType, Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PHONE = /^[0-9+\-\s()]{9,20}$/;

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** อ่านรายการจากตะกร้า (ส่งมาเป็น JSON) ตรวจรูปแบบเบื้องต้น ฐานข้อมูลจะตรวจละเอียดอีกรอบ */
function parseItems(raw: string): unknown[] | null {
  let items: unknown;
  try {
    items = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_CART_LINES) return null;
  const valid = items.every((item) => {
    if (typeof item !== "object" || item === null) return false;
    const { type, id, quantity } = item as Record<string, unknown>;
    return (
      (type === "menu" || type === "bean") &&
      typeof id === "string" &&
      UUID.test(id) &&
      Number.isInteger(quantity) &&
      (quantity as number) >= 1 &&
      (quantity as number) <= 20
    );
  });
  return valid ? items : null;
}

/**
 * สร้างออร์เดอร์จากตะกร้า
 * ราคา ยอดรวม และการตัดสต็อก ฐานข้อมูลคิดเองทั้งหมด (ฟังก์ชัน create_order)
 */
export async function placeOrder(
  _prev: PlaceOrderState,
  formData: FormData,
): Promise<PlaceOrderState> {
  const items = parseItems(text(formData, "items"));
  if (!items) {
    return { status: "error", message: "ตะกร้าว่างหรือข้อมูลไม่ถูกต้อง กรุณาเพิ่มสินค้าใหม่อีกครั้ง" };
  }

  const fulfillment = text(formData, "fulfillment") as FulfillmentType;
  if (fulfillment !== "pickup" && fulfillment !== "delivery") {
    return { status: "error", message: "กรุณาเลือกรับที่ร้านหรือจัดส่ง" };
  }

  const errors: Record<string, string> = {};
  const customerName = text(formData, "customer_name");
  if (!customerName) errors.customer_name = "กรุณากรอกชื่อผู้รับ";
  else if (customerName.length > 100) errors.customer_name = "ชื่อยาวเกิน 100 ตัวอักษร";

  const phone = text(formData, "phone");
  if (phone && !PHONE.test(phone)) errors.phone = "เบอร์โทรไม่ถูกต้อง";
  else if (fulfillment === "delivery" && !phone) errors.phone = "การจัดส่งต้องกรอกเบอร์โทร";

  const address = fulfillment === "delivery" ? text(formData, "address") : "";
  if (fulfillment === "delivery" && !address) errors.address = "กรุณากรอกที่อยู่สำหรับจัดส่ง";
  else if (address.length > 500) errors.address = "ที่อยู่ยาวเกิน 500 ตัวอักษร";

  const note = text(formData, "note");
  if (note.length > 300) errors.note = "หมายเหตุยาวเกิน 300 ตัวอักษร";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "กรุณาแก้ช่องที่มีข้อความสีแดง", fieldErrors: errors };
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { status: "error", message: orderErrorMessage({ message: "NOT_AUTHENTICATED" }) };

  const { data: orderId, error } = await supabase.rpc("create_order", {
    p_items: items as Json,
    p_fulfillment: fulfillment,
    p_customer_name: customerName,
    p_phone: phone,
    p_address: address,
    p_note: note,
  });
  if (error || !orderId) {
    if (error) console.error("[order:create]", error.message, error.details ?? "");
    return { status: "error", message: orderErrorMessage(error ?? { message: "" }) };
  }

  // จำเบอร์และที่อยู่ไว้ในโปรไฟล์สำหรับครั้งหน้า (ไม่สำเร็จก็ไม่กระทบออร์เดอร์)
  if (formData.get("save_profile") === "on" && (phone || address)) {
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        ...(phone ? { phone } : {}),
        ...(address ? { address } : {}),
      })
      .eq("id", userId);
    if (profileError) console.error("[order:save-profile]", profileError.message);
  }

  return { status: "success", orderId };
}

/**
 * แนบสลิป: เบราว์เซอร์อัปโหลดรูปเข้า bucket "slips" เองแล้ว ตรงนี้แค่บันทึก path และเปลี่ยนสถานะเป็น paid
 * ฟังก์ชัน submit_payment_slip ในฐานข้อมูลตรวจว่าเป็นออร์เดอร์ของคนนี้ ยังรอชำระ และไฟล์อยู่ในโฟลเดอร์ของออร์เดอร์นี้จริง
 */
export async function submitPaymentSlip(orderId: string, slipPath: string): Promise<OrderActionState> {
  if (typeof orderId !== "string" || !UUID.test(orderId)) {
    return { status: "error", message: orderErrorMessage({ message: "ORDER_NOT_FOUND" }) };
  }
  if (typeof slipPath !== "string" || !slipPath || slipPath.length > 300) {
    return { status: "error", message: orderErrorMessage({ message: "INVALID_SLIP" }) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_payment_slip", {
    p_order_id: orderId,
    p_slip_path: slipPath,
  });
  if (error) {
    console.error("[order:slip]", error.message);
    return { status: "error", message: orderErrorMessage(error) };
  }
  return { status: "success" };
}

/** ลูกค้ายกเลิกออร์เดอร์ที่ยังไม่แนบสลิป (ฐานข้อมูลคืนสต็อกเมล็ดกาแฟให้) */
export async function cancelMyOrder(
  _prev: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const orderId = text(formData, "order_id");
  if (!UUID.test(orderId)) {
    return { status: "error", message: orderErrorMessage({ message: "ORDER_NOT_FOUND" }) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_my_order", { p_order_id: orderId });
  if (error) {
    console.error("[order:cancel]", error.message);
    return { status: "error", message: orderErrorMessage(error) };
  }
  return { status: "success" };
}

/** ลูกค้าลบออร์เดอร์ที่ยกเลิกแล้วออกจากรายการของตัวเอง (ร้านยังเห็นตามปกติ) */
export async function hideMyOrder(
  _prev: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const orderId = text(formData, "order_id");
  if (!UUID.test(orderId)) {
    return { status: "error", message: orderErrorMessage({ message: "ORDER_NOT_FOUND" }) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("hide_my_order", { p_order_id: orderId });
  if (error) {
    console.error("[order:hide]", error.message);
    return { status: "error", message: orderErrorMessage(error) };
  }
  // ให้หน้า "ออร์เดอร์ของฉัน" โหลดรายการใหม่ (ออร์เดอร์ที่ลบหายไปทันที)
  refresh();
  return { status: "success" };
}

/** ลูกค้ากด "รับสินค้าแล้ว" (ถ้าพนักงานปิดออร์เดอร์ไปก่อน ก็ถือว่าสำเร็จ) */
export async function confirmOrderReceived(
  _prev: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const orderId = text(formData, "order_id");
  if (!UUID.test(orderId)) {
    return { status: "error", message: orderErrorMessage({ message: "ORDER_NOT_FOUND" }) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("confirm_order_received", { p_order_id: orderId });
  if (error) {
    console.error("[order:received]", error.message);
    return { status: "error", message: orderErrorMessage(error) };
  }
  return { status: "success" };
}

const MAX_RATING_COMMENT = 500;

/** ให้คะแนนความพึงพอใจ 0–10 (1 ออร์เดอร์ได้ครั้งเดียว ฐานข้อมูลกันซ้ำให้) */
export async function submitRating(
  _prev: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const orderId = text(formData, "order_id");
  if (!UUID.test(orderId)) {
    return { status: "error", message: orderErrorMessage({ message: "ORDER_NOT_FOUND" }) };
  }
  const rawScore = text(formData, "score");
  const score = Number(rawScore);
  if (rawScore === "" || !Number.isInteger(score) || score < 0 || score > 10) {
    return { status: "error", message: orderErrorMessage({ message: "INVALID_SCORE" }) };
  }
  const comment = text(formData, "comment");
  if (comment.length > MAX_RATING_COMMENT) {
    return { status: "error", message: `ความคิดเห็นยาวเกิน ${MAX_RATING_COMMENT} ตัวอักษร` };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_rating", {
    p_order_id: orderId,
    p_score: score,
    p_comment: comment,
  });
  if (error) {
    console.error("[order:rating]", error.message);
    return { status: "error", message: orderErrorMessage(error) };
  }
  return { status: "success" };
}
