// ตะกร้าสินค้า: ชนิดข้อมูลและตัวช่วย (ใช้ได้ทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์)
// ราคาในตะกร้าใช้แสดงผลเท่านั้น ยอดที่ต้องจ่ายจริงคำนวณใหม่ในฐานข้อมูลตอนสั่ง

import {
  MAX_QUANTITY,
  SWEETNESS_LEVELS,
  TEMPERATURE_LABELS,
  type Sweetness,
  type Temperature,
} from "@/lib/catalog";

export type CartLine = {
  /** รายการเดียวกัน (สินค้า + แบบ + ความหวานเดียวกัน) จะรวมจำนวนกัน */
  key: string;
  type: "menu" | "bean";
  id: string;
  name: string;
  /** ราคาต่อชิ้น ณ ตอนใส่ตะกร้า (แสดงผลเท่านั้น) */
  unitPrice: number;
  quantity: number;
  temperature: Temperature | null;
  sweetness: Sweetness | null;
  imageUrl: string | null;
  /** จำนวนสูงสุดที่สั่งได้ (เมล็ดกาแฟ = สต็อก ณ ตอนใส่) */
  maxQuantity: number;
};

export type NewCartLine = Omit<CartLine, "key">;

/** จำนวนรายการ (บรรทัด) สูงสุดในตะกร้า ต้องตรงกับฟังก์ชัน create_order */
export const MAX_CART_LINES = 30;

export const CART_STORAGE_KEY = "coffeemade-cart-v1";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TEMPERATURES = Object.keys(TEMPERATURE_LABELS) as Temperature[];

export function cartLineKey(line: Pick<CartLine, "type" | "id" | "temperature" | "sweetness">): string {
  return [line.type, line.id, line.temperature ?? "-", line.sweetness ?? "-"].join(":");
}

/** "เย็น หวาน 50%" */
export function describeOptions(line: {
  temperature: Temperature | null;
  sweetness: number | null;
}): string {
  const parts: string[] = [];
  if (line.temperature) parts.push(TEMPERATURE_LABELS[line.temperature]);
  if (line.sweetness !== null) parts.push(`หวาน ${line.sweetness}%`);
  return parts.join(" ");
}

function clampQuantity(quantity: number, max: number): number {
  return Math.max(1, Math.min(Math.floor(quantity), max, MAX_QUANTITY));
}

/**
 * ตรวจข้อมูลตะกร้าที่อ่านจาก localStorage (อาจเสียหรือถูกแก้ด้วยมือ)
 * รายการที่รูปแบบผิดจะถูกทิ้ง
 */
export function sanitizeCart(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  const lines: CartLine[] = [];
  for (const raw of value) {
    if (typeof raw !== "object" || raw === null) continue;
    const item = raw as Record<string, unknown>;
    const type = item.type === "menu" || item.type === "bean" ? item.type : null;
    const id = typeof item.id === "string" && UUID.test(item.id) ? item.id : null;
    const name = typeof item.name === "string" ? item.name.slice(0, 80) : "";
    const unitPrice = Number(item.unitPrice);
    const quantity = Number(item.quantity);
    const maxQuantity = Number(item.maxQuantity);
    if (!type || !id || !name || !Number.isFinite(unitPrice) || unitPrice <= 0) continue;
    if (!Number.isFinite(quantity) || quantity < 1) continue;

    const temperature =
      type === "menu" && TEMPERATURES.includes(item.temperature as Temperature)
        ? (item.temperature as Temperature)
        : null;
    if (type === "menu" && !temperature) continue;
    const sweetness = SWEETNESS_LEVELS.includes(item.sweetness as Sweetness)
      ? (item.sweetness as Sweetness)
      : null;
    const max = Number.isFinite(maxQuantity) && maxQuantity >= 1 ? Math.min(maxQuantity, MAX_QUANTITY) : MAX_QUANTITY;

    const line: CartLine = {
      key: "",
      type,
      id,
      name,
      unitPrice: Math.round(unitPrice),
      quantity: clampQuantity(quantity, max),
      temperature,
      sweetness: type === "menu" ? sweetness : null,
      imageUrl: typeof item.imageUrl === "string" && item.imageUrl.startsWith("https://") ? item.imageUrl : null,
      maxQuantity: max,
    };
    line.key = cartLineKey(line);
    if (!lines.some((existing) => existing.key === line.key)) lines.push(line);
    if (lines.length >= MAX_CART_LINES) break;
  }
  return lines;
}

/** เพิ่มรายการ: ถ้ามีแบบเดียวกันอยู่แล้วจะรวมจำนวน (ไม่เกินจำนวนสูงสุด) */
export function addCartLine(lines: CartLine[], added: NewCartLine): { lines: CartLine[]; capped: boolean } {
  const key = cartLineKey(added);
  const existing = lines.find((line) => line.key === key);
  if (existing) {
    const max = Math.min(added.maxQuantity, MAX_QUANTITY);
    const wanted = existing.quantity + added.quantity;
    const quantity = clampQuantity(wanted, max);
    return {
      lines: lines.map((line) =>
        line.key === key ? { ...line, ...added, key, quantity, maxQuantity: max } : line,
      ),
      capped: quantity < wanted,
    };
  }
  if (lines.length >= MAX_CART_LINES) return { lines, capped: true };
  const quantity = clampQuantity(added.quantity, added.maxQuantity);
  return {
    lines: [...lines, { ...added, key, quantity }],
    capped: quantity < added.quantity,
  };
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
}

/** ข้อมูลที่ส่งไปสร้างออร์เดอร์: ส่งแค่ "อะไร แบบไหน กี่ชิ้น" ไม่ส่งราคา */
export function cartToOrderItems(lines: CartLine[]) {
  return lines.map((line) => ({
    type: line.type,
    id: line.id,
    temperature: line.temperature,
    sweetness: line.sweetness,
    quantity: line.quantity,
  }));
}
