import "server-only";

import { getCurrentUser } from "@/lib/auth/user";
import type { OrderItemRow, OrderRow, RatingRow } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type CheckoutSettings = {
  deliveryEnabled: boolean;
  deliveryFee: number;
  /** ร้านตั้งเบอร์พร้อมเพย์แล้วหรือยัง (ยังไม่ตั้ง = สั่งไม่ได้) */
  paymentReady: boolean;
};

export type CustomerContact = {
  name: string;
  phone: string;
  address: string;
};

/** การตั้งค่าที่หน้าตะกร้าต้องใช้ และข้อมูลติดต่อเดิมของลูกค้า (อ่านด้วยสิทธิ์ของลูกค้าเอง) */
export async function getCartContext(): Promise<{
  settings: CheckoutSettings;
  contact: CustomerContact;
}> {
  const supabase = await createClient();
  const user = await getCurrentUser();

  const [{ data: settings, error: settingsError }, { data: profile }] = await Promise.all([
    supabase.from("shop_settings").select("*").eq("id", 1).maybeSingle(),
    user
      ? supabase.from("profiles").select("full_name, phone, address").eq("id", user.id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  if (settingsError) console.error("[cart] load settings", settingsError.message);

  return {
    settings: {
      deliveryEnabled: settings?.delivery_enabled ?? false,
      deliveryFee: settings?.delivery_fee ?? 0,
      paymentReady: Boolean(settings?.promptpay_id),
    },
    contact: {
      name: profile?.full_name ?? user?.name ?? "",
      phone: profile?.phone ?? "",
      address: profile?.address ?? "",
    },
  };
}

/** เบอร์พร้อมเพย์ของร้าน สำหรับสร้าง QR ในหน้าชำระเงิน (null = ร้านยังไม่ได้ตั้ง) */
export async function getPromptPayId(): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("shop_settings")
    .select("promptpay_id")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(`โหลดการตั้งค่าชำระเงินไม่สำเร็จ: ${error.message}`);
  return data?.promptpay_id ?? null;
}

export type MyOrderListItem = Pick<
  OrderRow,
  "id" | "order_no" | "status" | "fulfillment" | "total" | "created_at"
> & {
  /** เช่น "ลาเต้ ×2, อเมริกาโน่ ×1 และอีก 2 รายการ" */
  summary: string;
  /** ส่งมอบแล้วแต่ยังไม่ได้ให้คะแนน */
  needsRating: boolean;
};

const MAX_LISTED_ORDERS = 50;

function summarizeItems(items: Pick<OrderItemRow, "name_snapshot" | "quantity">[]): string {
  const shown = items.slice(0, 2).map((item) => `${item.name_snapshot} ×${item.quantity}`);
  const more = items.length - shown.length;
  return more > 0 ? `${shown.join(", ")} และอีก ${more} รายการ` : shown.join(", ");
}

/**
 * ออร์เดอร์ของคนที่ล็อกอินอยู่ ล่าสุดก่อน
 * กรองด้วย user_id เสมอ เพราะ RLS ให้พนักงาน/แอดมินเห็นออร์เดอร์ของทุกคน
 */
export async function getMyOrders(): Promise<MyOrderListItem[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, order_no, status, fulfillment, total, created_at")
    .eq("user_id", user.id)
    // ออร์เดอร์ที่ลูกค้าลบออกจากรายการแล้ว (migrations/0006)
    .eq("hidden_by_customer", false)
    .order("created_at", { ascending: false })
    .limit(MAX_LISTED_ORDERS);
  if (error) throw new Error(`โหลดออร์เดอร์ไม่สำเร็จ: ${error.message}`);
  if (orders.length === 0) return [];

  const completedIds = orders.filter((order) => order.status === "completed").map((order) => order.id);
  const [itemsResult, ratingsResult] = await Promise.all([
    supabase
      .from("order_items")
      .select("order_id, name_snapshot, quantity")
      .in(
        "order_id",
        orders.map((order) => order.id),
      )
      .order("item_type", { ascending: false })
      .order("name_snapshot", { ascending: true }),
    completedIds.length > 0
      ? supabase.from("ratings").select("order_id").in("order_id", completedIds)
      : null,
  ]);
  if (itemsResult.error) throw new Error(`โหลดรายการในออร์เดอร์ไม่สำเร็จ: ${itemsResult.error.message}`);
  // โหลดคะแนนไม่ได้ (เช่น ยังไม่ได้รัน migrations/0005) ไม่ต้องขึ้นป้ายรอให้คะแนน
  if (ratingsResult?.error) console.error("[orders] load ratings", ratingsResult.error.message);
  const ratingsLoaded = ratingsResult !== null && !ratingsResult.error;
  const rated = new Set((ratingsResult?.data ?? []).map((rating) => rating.order_id));

  return orders.map((order) => ({
    ...order,
    summary: summarizeItems(itemsResult.data.filter((item) => item.order_id === order.id)),
    needsRating: order.status === "completed" && ratingsLoaded && !rated.has(order.id),
  }));
}

export type OrderWithItems = {
  order: OrderRow;
  items: OrderItemRow[];
  /** คะแนนที่ลูกค้าให้ไว้แล้ว (null = ยังไม่ได้ให้ หรือโหลดไม่ได้) */
  rating: Pick<RatingRow, "score" | "comment" | "created_at"> | null;
};

/** ออร์เดอร์ของลูกค้าที่ล็อกอินอยู่ (RLS กันไม่ให้เห็นของคนอื่น) null = ไม่พบ */
export async function getMyOrder(id: string): Promise<OrderWithItems | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data: order, error } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`โหลดออร์เดอร์ไม่สำเร็จ: ${error.message}`);
  if (!order) return null;

  const [itemsResult, ratingResult] = await Promise.all([
    supabase
      .from("order_items")
      .select("*")
      .eq("order_id", id)
      .order("item_type", { ascending: false })
      .order("name_snapshot", { ascending: true }),
    order.status === "completed"
      ? supabase.from("ratings").select("score, comment, created_at").eq("order_id", id).maybeSingle()
      : null,
  ]);
  if (itemsResult.error) throw new Error(`โหลดรายการในออร์เดอร์ไม่สำเร็จ: ${itemsResult.error.message}`);
  if (ratingResult?.error) console.error("[order] load rating", ratingResult.error.message);

  return { order, items: itemsResult.data, rating: ratingResult?.data ?? null };
}
