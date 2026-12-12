// ข้อมูลร้าน: ชนิดข้อมูล ค่าเริ่มต้น และตัวแปลงจากฐานข้อมูล
// (ใช้ได้ทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์ ตัวดึงข้อมูลอยู่ที่ lib/data/shop.ts)

import { publicImageUrl } from "@/lib/storage";
import type {
  GalleryImageRow,
  Json,
  ShopInfoRow,
  ShopReviewRow,
} from "@/lib/supabase/database.types";

export type OpeningHours = {
  days: string;
  time: string;
};

export type HighlightIcon = "flame" | "mountain" | "wifi";
const HIGHLIGHT_ICON_NAMES: readonly HighlightIcon[] = ["flame", "mountain", "wifi"];

export type ShopHighlight = {
  icon: HighlightIcon;
  title: string;
  description: string;
};

export type ShopInfo = {
  name: string;
  /** หัวข้อใหญ่หน้าแรก เว้นวรรคตรงที่ยอมให้ขึ้นบรรทัดใหม่ได้ */
  tagline: string;
  heroText: string;
  intro: string[];
  highlights: ShopHighlight[];
  address: string | null;
  phone: string | null;
  lineId: string | null;
  openHours: OpeningHours[];
  mapUrl: string | null;
  /** รูปใหญ่หน้าแรก null = ใช้ภาพวาด */
  heroImageUrl: string | null;
  /** โลโก้ร้าน null = ใช้วงกลมไอคอน */
  logoUrl: string | null;
  /** รูปบรรยากาศร้านเป็นพื้นหลังส่วนบนของหน้าแรก null = พื้นเข้ม */
  heroBackgroundUrl: string | null;
};

export type GalleryPhoto = {
  id: string;
  url: string;
  caption: string;
};

export type ShopReview = {
  id: string;
  reviewerName: string;
  content: string;
  stars: number;
  /** เช่น "พฤศจิกายน 2569" */
  visitedOn: string | null;
};

/**
 * ใช้เมื่อยังไม่ได้เชื่อม Supabase ยังไม่มีข้อมูลร้าน หรือโหลดไม่สำเร็จ
 * (ข้อความร้านเดียวกับ supabase/seed.sql และไม่มีข้อมูลติดต่อเหมือนกัน)
 */
export const DEFAULT_SHOP_INFO: ShopInfo = {
  name: "Coffee Made Phere",
  tagline: "กาแฟคั่วเอง จากเมืองแพร่",
  heroText:
    "ชงสดทุกแก้วจากเมล็ดที่เราคั่วเองในร้าน มานั่งชิล นั่งทำงาน หรือสั่งกลับบ้านก็ได้ สมัครสมาชิกเพื่อสั่งเมนูและเมล็ดกาแฟออนไลน์",
  intro: [
    "Coffee Made Phere เริ่มจากคนชอบกาแฟไม่กี่คน ที่อยากมีร้านเล็ก ๆ ให้เพื่อนบ้านแวะมานั่งคุยกัน เราคั่วเมล็ดเองในร้านทีละน้อย เพื่อให้ทุกแก้วสดและหอมเหมือนกันทุกวัน",
    "จะนั่งทำงานริมหน้าต่าง นั่งเล่นในสวนหลังร้าน หรือแวะซื้อเมล็ดกลับไปชงที่บ้านก็ได้ บาริสต้าของเรายินดีแนะนำเมนูและวิธีชงให้เสมอ",
  ],
  highlights: [
    { icon: "mountain", title: "เมล็ดจากดอยภาคเหนือ", description: "รับเมล็ดตรงจากเกษตรกร ทั้งอาราบิก้าและโรบัสต้า" },
    { icon: "wifi", title: "นั่งทำงานได้สบาย", description: "มี Wi-Fi ฟรี ปลั๊กไฟทุกโต๊ะ และที่จอดรถหน้าร้าน" },
  ],
  // ไม่มีข้อมูลติดต่อสำรอง: ถ้าอ่านฐานข้อมูลไม่ได้ ไม่แสดงดีกว่าแสดงที่อยู่/เบอร์ที่ไม่ใช่ของจริง
  address: "",
  phone: "",
  lineId: "",
  openHours: [],
  mapUrl: "",
  heroImageUrl: null,
  logoUrl: null,
  heroBackgroundUrl: null,
};

// ---------------------------------------------------------------------
// ตัวแปลงข้อมูลจากฐานข้อมูล (ข้อมูลรูปแบบผิดจะถูกข้ามไป ไม่ทำให้หน้าเว็บพัง)
// ---------------------------------------------------------------------

function isRecord(value: Json): value is { [key: string]: Json | undefined } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: Json | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

function parseHighlights(json: Json): ShopHighlight[] {
  if (!Array.isArray(json)) return [];
  return json.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const icon = text(entry.icon) as HighlightIcon;
    const title = text(entry.title);
    if (!title) return [];
    return [
      {
        icon: HIGHLIGHT_ICON_NAMES.includes(icon) ? icon : "flame",
        title,
        description: text(entry.description),
      },
    ];
  });
}

function parseOpenHours(json: Json): OpeningHours[] {
  if (!Array.isArray(json)) return [];
  return json.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const days = text(entry.days);
    const time = text(entry.time);
    return days && time ? [{ days, time }] : [];
  });
}

export function shopInfoFromRow(row: ShopInfoRow): ShopInfo {
  return {
    name: row.name,
    tagline: row.tagline,
    heroText: row.hero_text ?? "",
    intro: (row.intro ?? "")
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    highlights: parseHighlights(row.highlights),
    address: row.address,
    phone: row.phone,
    lineId: row.line_id,
    openHours: parseOpenHours(row.open_hours),
    mapUrl: row.map_url,
    heroImageUrl: publicImageUrl("gallery", row.hero_image_path),
    logoUrl: publicImageUrl("gallery", row.logo_image_path),
    heroBackgroundUrl: publicImageUrl("gallery", row.hero_background_path),
  };
}

export function galleryPhotoFromRow(row: GalleryImageRow): GalleryPhoto | null {
  const url = publicImageUrl("gallery", row.image_path);
  return url ? { id: row.id, url, caption: row.caption } : null;
}

const VISITED_FORMAT = new Intl.DateTimeFormat("th-TH", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Bangkok",
});

export function reviewFromRow(row: ShopReviewRow): ShopReview {
  return {
    id: row.id,
    reviewerName: row.reviewer_name,
    content: row.content,
    stars: row.stars,
    // วันที่ในฐานข้อมูลเป็นแบบไม่มีเวลา ตีความเป็นเวลาไทย
    visitedOn: row.visited_on
      ? VISITED_FORMAT.format(new Date(`${row.visited_on}T12:00:00+07:00`))
      : null,
  };
}

/** คะแนนรีวิวเฉลี่ย (เต็ม 5) คืนค่า 0 ถ้ายังไม่มีรีวิว */
export function averageStars(reviews: { stars: number }[]): number {
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, review) => sum + review.stars, 0);
  return total / reviews.length;
}

/** แปลงเบอร์โทรเป็นลิงก์ tel: (ตัดขีดออก) */
export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
