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

export type Database = {
  public: {
    Tables: {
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
    };
    Enums: {
      app_role: AppRole;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
