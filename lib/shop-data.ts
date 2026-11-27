// ข้อมูลตัวอย่างของร้าน (Phase 1)
// Phase 3 จะย้ายไปเก็บในตาราง shop_info, gallery_images, shop_reviews ของ Supabase
// และให้แอดมินแก้ไขผ่านหน้าเว็บได้ ที่อยู่ เบอร์โทร และ LINE ด้านล่างเป็นค่าสมมติทั้งหมด

export type OpeningHours = {
  days: string;
  time: string;
};

export type HighlightIcon = "flame" | "mountain" | "wifi";

export type ShopHighlight = {
  icon: HighlightIcon;
  title: string;
  description: string;
};

export type ShopInfo = {
  name: string;
  /** สโลแกนแบ่งเป็นวลี เพื่อให้หัวข้อใหญ่ตัดบรรทัดตรงรอยต่อวลี (ดู PhraseText) */
  taglinePhrases: string[];
  intro: string[];
  highlights: ShopHighlight[];
  address: string;
  phone: string;
  lineId: string;
  openHours: OpeningHours[];
  mapUrl: string;
};

/** ชื่อภาพวาดที่ใช้แทนรูปถ่าย จนกว่าแอดมินจะอัปโหลดรูปจริงใน Phase 3 */
export type SceneName =
  | "window-seat"
  | "coffee-bar"
  | "garden"
  | "latte-art"
  | "roaster";

export type GalleryImage = {
  id: string;
  caption: string;
  scene: SceneName;
};

export type ShopReview = {
  id: string;
  reviewerName: string;
  content: string;
  stars: 1 | 2 | 3 | 4 | 5;
  visitedOn: string;
};

export const shopInfo: ShopInfo = {
  name: "Coffee Made Phere",
  taglinePhrases: ["กาแฟคั่วเอง ในบรรยากาศ", "ที่อยากนั่งนาน"],
  intro: [
    "Coffee Made Phere เริ่มจากคนชอบกาแฟไม่กี่คน ที่อยากมีร้านเล็ก ๆ ให้เพื่อนบ้านแวะมานั่งคุยกัน เราคั่วเมล็ดเองในร้านทีละน้อย เพื่อให้ทุกแก้วสดและหอมเหมือนกันทุกวัน",
    "จะนั่งทำงานริมหน้าต่าง นั่งเล่นในสวนหลังร้าน หรือแวะซื้อเมล็ดกลับไปชงที่บ้านก็ได้ บาริสต้าของเรายินดีแนะนำเมนูและวิธีชงให้เสมอ",
  ],
  highlights: [
    {
      icon: "flame",
      title: "คั่วสดทุกสัปดาห์",
      description: "คั่วเมล็ดในร้านทีละน้อย กาแฟจึงสดและหอมเสมอ",
    },
    {
      icon: "mountain",
      title: "เมล็ดจากดอยภาคเหนือ",
      description: "รับเมล็ดตรงจากเกษตรกร ทั้งอาราบิก้าและโรบัสต้า",
    },
    {
      icon: "wifi",
      title: "นั่งทำงานได้สบาย",
      description: "มี Wi-Fi ฟรี ปลั๊กไฟทุกโต๊ะ และที่จอดรถหน้าร้าน",
    },
  ],
  address: "88/8 หมู่ 3 ตำบลในเวียง อำเภอเมืองแพร่ จังหวัดแพร่ 54000",
  phone: "081-234-5678",
  lineId: "@coffeemadephere",
  openHours: [
    { days: "จันทร์ – ศุกร์", time: "07:00 – 18:00 น." },
    { days: "เสาร์ – อาทิตย์", time: "08:00 – 19:00 น." },
  ],
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=Coffee%20Made%20Phere",
};

/** สโลแกนแบบข้อความเดียว ใช้กับชื่อแท็บเบราว์เซอร์และ footer */
export const shopTagline = shopInfo.taglinePhrases.join("");

export const galleryImages: GalleryImage[] = [
  { id: "g1", caption: "มุมริมหน้าต่าง แดดเช้าส่องถึงโต๊ะ", scene: "window-seat" },
  { id: "g2", caption: "บาร์กาแฟ ชงสดทุกแก้ว", scene: "coffee-bar" },
  { id: "g3", caption: "สวนหลังร้าน นั่งเล่นได้ทั้งวัน", scene: "garden" },
  { id: "g4", caption: "ลาเต้อาร์ตจากบาริสต้าประจำร้าน", scene: "latte-art" },
  { id: "g5", caption: "เครื่องคั่วเมล็ดในร้าน", scene: "roaster" },
];

export const shopReviews: ShopReview[] = [
  {
    id: "r1",
    reviewerName: "ณัฐธิดา ส.",
    content:
      "ลาเต้นมโอ๊ตหอมมาก ฟองนุ่ม นั่งทำงานริมหน้าต่างได้ทั้งบ่าย ปลั๊กไฟมีทุกโต๊ะ พนักงานใจดีค่ะ",
    stars: 5,
    visitedOn: "พฤศจิกายน 2569",
  },
  {
    id: "r2",
    reviewerName: "กิตติพงษ์ ร.",
    content:
      "ซื้อเมล็ดคั่วกลางกลับไปดริปที่บ้าน กลิ่นผลไม้ชัด หวานติดปลายลิ้น ทางร้านสอนวิธีชงให้ด้วย",
    stars: 5,
    visitedOn: "ตุลาคม 2569",
  },
  {
    id: "r3",
    reviewerName: "พิมพ์ชนก ท.",
    content:
      "สวนหลังร้านร่มรื่น เหมาะมานั่งชิลตอนเย็น แต่เสาร์อาทิตย์คนเยอะนิดหน่อย ต้องรอคิวประมาณ 10 นาที",
    stars: 4,
    visitedOn: "ตุลาคม 2569",
  },
  {
    id: "r4",
    reviewerName: "ธนวัฒน์ ก.",
    content:
      "ซื้ออเมริกาโน่เย็นทุกเช้าก่อนไปทำงาน รสชาติคงที่ทุกแก้ว เข้มกำลังดี ไม่เปรี้ยว",
    stars: 5,
    visitedOn: "กันยายน 2569",
  },
];

/** คะแนนรีวิวเฉลี่ย (เต็ม 5) คืนค่า 0 ถ้ายังไม่มีรีวิว */
export function averageStars(reviews: ShopReview[]): number {
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, review) => sum + review.stars, 0);
  return total / reviews.length;
}

/** แปลงเบอร์โทรเป็นลิงก์ tel: (ตัดขีดออก) */
export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
