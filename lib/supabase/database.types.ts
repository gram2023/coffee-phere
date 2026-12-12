/**
 * ชนิดข้อมูลของตารางใน Supabase (เขียนเองให้ตรงกับไฟล์ใน supabase/migrations)
 * เมื่อเพิ่มตารางหรือคอลัมน์ ต้องแก้ที่นี่ด้วย
 * (หรือสร้างใหม่ทั้งไฟล์ด้วย `npx supabase gen types typescript` ภายหลัง)
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole = "customer" | "staff" | "admin";
export type BeanType = "arabica" | "robusta" | "blend";
export type RoastLevel = "light" | "medium" | "dark";
export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "accepted"
  | "preparing"
  | "ready"
  | "delivering"
  | "completed"
  | "rejected"
  | "cancelled";
export type FulfillmentType = "pickup" | "delivery";

/** Insert: ต้องใส่เฉพาะช่องใน Required ที่เหลือมีค่าเริ่มต้นในฐานข้อมูล / Update: ใส่เฉพาะช่องที่แก้ */
type TableDef<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  role: AppRole;
  created_at: string;
  updated_at: string;
};

export type MenuItemRow = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  /** ราคา (บาท) null = ไม่มีแบบนั้นขาย */
  price_hot: number | null;
  price_iced: number | null;
  price_frappe: number | null;
  sweetness_enabled: boolean;
  /** path ใน Storage bucket "menu" */
  image_path: string | null;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type CoffeeBeanRow = {
  id: string;
  name: string;
  description: string | null;
  bean_type: BeanType;
  origin: string;
  roast_level: RoastLevel;
  tasting_notes: string | null;
  pack_size_g: number;
  price: number;
  stock: number;
  /** path ใน Storage bucket "beans" */
  image_path: string | null;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ShopInfoRow = {
  id: number;
  name: string;
  tagline: string;
  hero_text: string | null;
  /** ย่อหน้าคั่นด้วยบรรทัดว่าง */
  intro: string | null;
  /** [{ icon, title, description }] */
  highlights: Json;
  address: string | null;
  phone: string | null;
  line_id: string | null;
  /** [{ days, time }] */
  open_hours: Json;
  map_url: string | null;
  /** path ใน Storage bucket "gallery" */
  hero_image_path: string | null;
  /** โลโก้ร้าน และรูปพื้นหลังส่วนบนของหน้าแรก (migrations/0007) */
  logo_image_path: string | null;
  hero_background_path: string | null;
  updated_at: string;
};

export type GalleryImageRow = {
  id: string;
  /** path ใน Storage bucket "gallery" */
  image_path: string;
  caption: string;
  sort_order: number;
  created_at: string;
};

export type ShopReviewRow = {
  id: string;
  reviewer_name: string;
  content: string;
  stars: number;
  visited_on: string | null;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
};

export type ShopSettingsRow = {
  id: number;
  /** ตัวเลขล้วน: เบอร์มือถือ 10 หลัก / เลขบัตร 13 หลัก / e-Wallet 15 หลัก */
  promptpay_id: string | null;
  delivery_enabled: boolean;
  delivery_fee: number;
  updated_at: string;
};

export type OrderRow = {
  id: string;
  /** เช่น CF-0001 */
  order_no: string;
  user_id: string | null;
  fulfillment: FulfillmentType;
  customer_name: string;
  phone: string | null;
  address: string | null;
  note: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: OrderStatus;
  /** path ใน bucket "slips" (ส่วนตัว) */
  slip_path: string | null;
  paid_at: string | null;
  /** เหตุผลที่พนักงานปฏิเสธสลิปครั้งล่าสุด (migrations/0004) */
  reject_reason: string | null;
  /** ลูกค้าลบออร์เดอร์ที่ยกเลิกแล้วออกจากรายการของตัวเอง (migrations/0006) ร้านยังเห็นตามปกติ */
  hidden_by_customer: boolean;
  created_at: string;
  updated_at: string;
};

/** คะแนนความพึงพอใจ 1 ครั้งต่อออร์เดอร์ (migrations/0005) */
export type RatingRow = {
  id: string;
  order_id: string;
  user_id: string | null;
  /** 0 = ไม่พอใจเลย, 10 = พอใจมากที่สุด */
  score: number;
  comment: string | null;
  created_at: string;
};

export type OrderItemRow = {
  id: string;
  order_id: string;
  item_type: "menu" | "bean";
  item_id: string | null;
  name_snapshot: string;
  temperature: "hot" | "iced" | "frappe" | null;
  sweetness: number | null;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type Database = {
  public: {
    Tables: {
      shop_settings: TableDef<ShopSettingsRow, never>;
      orders: TableDef<
        OrderRow,
        "fulfillment" | "customer_name" | "subtotal" | "total"
      >;
      order_items: TableDef<
        OrderItemRow,
        "order_id" | "item_type" | "name_snapshot" | "unit_price" | "quantity" | "line_total"
      >;
      ratings: TableDef<RatingRow, "order_id" | "score">;
      profiles: TableDef<ProfileRow, "id" | "email">;
      menu_items: TableDef<MenuItemRow, "name">;
      coffee_beans: TableDef<
        CoffeeBeanRow,
        "name" | "bean_type" | "origin" | "roast_level" | "pack_size_g" | "price"
      >;
      shop_info: TableDef<ShopInfoRow, "name" | "tagline">;
      gallery_images: TableDef<GalleryImageRow, "image_path" | "caption">;
      shop_reviews: TableDef<ShopReviewRow, "reviewer_name" | "content" | "stars">;
    };
    Views: { [_ in never]: never };
    Functions: {
      current_app_role: {
        Args: Record<PropertyKey, never>;
        Returns: AppRole;
      };
      /** คืน id ของออร์เดอร์ใหม่ (ดู supabase/migrations/0003) */
      create_order: {
        Args: {
          p_items: Json;
          p_fulfillment: FulfillmentType;
          p_customer_name: string;
          p_phone: string;
          p_address: string;
          p_note: string;
        };
        Returns: string;
      };
      submit_payment_slip: {
        Args: { p_order_id: string; p_slip_path: string };
        Returns: undefined;
      };
      cancel_my_order: {
        Args: { p_order_id: string };
        Returns: undefined;
      };
      hide_my_order: {
        Args: { p_order_id: string };
        Returns: undefined;
      };
      /** ลูกค้ากด "รับสินค้าแล้ว" (ดู supabase/migrations/0005) */
      confirm_order_received: {
        Args: { p_order_id: string };
        Returns: undefined;
      };
      submit_rating: {
        Args: { p_order_id: string; p_score: number; p_comment: string };
        Returns: undefined;
      };
      /** พนักงาน/แอดมินเปลี่ยนสถานะ (ดู supabase/migrations/0004) */
      staff_set_order_status: {
        Args: { p_order_id: string; p_next: OrderStatus; p_reason?: string | null };
        Returns: undefined;
      };
    };
    Enums: {
      app_role: AppRole;
      order_status: OrderStatus;
      fulfillment_type: FulfillmentType;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
