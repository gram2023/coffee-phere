import "server-only";

import { getCurrentUser } from "@/lib/auth/user";
import type { OrderItemRow, OrderRow } from "@/lib/supabase/database.types";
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

export type OrderWithItems = { order: OrderRow; items: OrderItemRow[] };

/** ออร์เดอร์ของลูกค้าที่ล็อกอินอยู่ (RLS กันไม่ให้เห็นของคนอื่น) null = ไม่พบ */
export async function getMyOrder(id: string): Promise<OrderWithItems | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data: order, error } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`โหลดออร์เดอร์ไม่สำเร็จ: ${error.message}`);
  if (!order) return null;

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", id)
    .order("item_type", { ascending: false })
    .order("name_snapshot", { ascending: true });
  if (itemsError) throw new Error(`โหลดรายการในออร์เดอร์ไม่สำเร็จ: ${itemsError.message}`);

  return { order, items };
}
