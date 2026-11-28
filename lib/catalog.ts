// ตัวช่วยเรื่องเมนูและเมล็ดกาแฟ ใช้ได้ทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์

import type {
  BeanType,
  CoffeeBeanRow,
  MenuItemRow,
  RoastLevel,
} from "@/lib/supabase/database.types";

export type Temperature = "hot" | "iced" | "frappe";

export const TEMPERATURE_LABELS: Record<Temperature, string> = {
  hot: "ร้อน",
  iced: "เย็น",
  frappe: "ปั่น",
};

/** ระดับความหวาน (%) ที่ลูกค้าเลือกได้ 100 = หวานปกติ */
export const SWEETNESS_LEVELS = [0, 25, 50, 75, 100] as const;
export type Sweetness = (typeof SWEETNESS_LEVELS)[number];
export const DEFAULT_SWEETNESS: Sweetness = 100;

/** จำนวนสูงสุดที่เลือกได้ต่อครั้ง */
export const MAX_QUANTITY = 20;

export type PriceOption = { temperature: Temperature; label: string; price: number };

/** ราคาของแบบที่มีขาย เรียงร้อน → เย็น → ปั่น */
export function menuPriceOptions(
  item: Pick<MenuItemRow, "price_hot" | "price_iced" | "price_frappe">,
): PriceOption[] {
  const options: PriceOption[] = [];
  if (item.price_hot !== null) options.push({ temperature: "hot", label: TEMPERATURE_LABELS.hot, price: item.price_hot });
  if (item.price_iced !== null) options.push({ temperature: "iced", label: TEMPERATURE_LABELS.iced, price: item.price_iced });
  if (item.price_frappe !== null) options.push({ temperature: "frappe", label: TEMPERATURE_LABELS.frappe, price: item.price_frappe });
  return options;
}

export function formatBaht(amount: number): string {
  return `${amount.toLocaleString("th-TH")} บาท`;
}

/** "45 บาท" หรือ "45–60 บาท" */
export function priceRangeLabel(options: PriceOption[]): string {
  if (options.length === 0) return "";
  const prices = options.map((o) => o.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatBaht(min) : `${min.toLocaleString("th-TH")}–${formatBaht(max)}`;
}

export type MenuCategoryGroup = { category: string; items: MenuItemRow[] };

/** จัดเมนูตามหมวด เรียงหมวดตามเมนูแรกของหมวดนั้น (ใช้ sort_order) */
export function groupMenuByCategory(items: MenuItemRow[]): MenuCategoryGroup[] {
  const groups = new Map<string, MenuItemRow[]>();
  for (const item of items) {
    const list = groups.get(item.category) ?? [];
    list.push(item);
    groups.set(item.category, list);
  }
  return [...groups].map(([category, list]) => ({ category, items: list }));
}

export const BEAN_TYPE_LABELS: Record<BeanType, string> = {
  arabica: "อาราบิก้า",
  robusta: "โรบัสต้า",
  blend: "เบลนด์",
};

export const ROAST_LABELS: Record<RoastLevel, string> = {
  light: "คั่วอ่อน",
  medium: "คั่วกลาง",
  dark: "คั่วเข้ม",
};

export const ROAST_STEPS: Record<RoastLevel, number> = { light: 1, medium: 2, dark: 3 };

/** เหลือเท่านี้หรือน้อยกว่า จะแสดงว่า "เหลือน้อย" */
export const LOW_STOCK_THRESHOLD = 5;

export type StockStatus = "out" | "low" | "in";

export function beanStockStatus(bean: Pick<CoffeeBeanRow, "stock" | "is_available">): StockStatus {
  if (!bean.is_available || bean.stock <= 0) return "out";
  if (bean.stock <= LOW_STOCK_THRESHOLD) return "low";
  return "in";
}
