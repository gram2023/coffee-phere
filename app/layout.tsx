import type { Metadata, Viewport } from "next";
import { Anuphan, Charm, Pridi } from "next/font/google";

import { getShopInfo } from "@/lib/data/shop";
import "./globals.css";

// ฟอนต์เนื้อหา: Anuphan (variable font ไฟล์เดียวครบทุกน้ำหนัก)
const anuphan = Anuphan({
  variable: "--font-anuphan",
  subsets: ["thai", "latin"],
});

// ฟอนต์หัวข้อ: Pridi ตัวมีเชิงแบบงานพิมพ์ไทยเก่า (ไม่ใช่ variable font จึงต้องระบุน้ำหนัก)
const pridi = Pridi({
  variable: "--font-pridi",
  subsets: ["thai", "latin"],
  weight: ["500", "600"],
});

// ตัวเขียนลายมือภาษาไทย: คำแรกของสโลแกนบนส่วนบนของหน้าแรกเท่านั้น
const charm = Charm({
  variable: "--font-charm",
  subsets: ["thai", "latin"],
  weight: "700",
});

// ชื่อร้านและสโลแกนมาจากฐานข้อมูล (ผ่านฟังก์ชันที่เก็บผลไว้ใช้ซ้ำ หน้าจึงยังสร้างล่วงหน้าได้)
export async function generateMetadata(): Promise<Metadata> {
  const shop = await getShopInfo();
  return {
    title: {
      default: `${shop.name} | ${shop.tagline}`,
      template: `%s | ${shop.name}`,
    },
    description:
      "ร้านกาแฟคั่วเอง ชงสดทุกแก้ว ดูบรรยากาศร้าน รีวิว เวลาเปิดปิด และสั่งเมนูกาแฟหรือเมล็ดกาแฟออนไลน์",
  };
}

export const viewport: Viewport = {
  themeColor: "#2b1d14",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${anuphan.variable} ${pridi.variable} ${charm.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          ข้ามไปที่เนื้อหาหลัก
        </a>
        {/* แถบเมนูและ <main id="main-content"> อยู่ใน layout ของแต่ละส่วน:
            หน้าร้าน app/(shop)/layout.tsx, หลังร้าน app/admin/layout.tsx และ app/staff/layout.tsx */}
        {children}
      </body>
    </html>
  );
}
