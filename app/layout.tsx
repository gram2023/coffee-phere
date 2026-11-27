import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai, Noto_Serif_Thai } from "next/font/google";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { shopInfo, shopTagline } from "@/lib/shop-data";
import "./globals.css";

// ฟอนต์เนื้อหา: IBM Plex Sans Thai (ไม่ใช่ variable font จึงต้องระบุน้ำหนัก)
const plexSansThai = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
});

// ฟอนต์หัวข้อ: Noto Serif Thai แบบมีเชิง (variable font)
const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-serif-thai",
  subsets: ["thai", "latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${shopInfo.name} | ${shopTagline}`,
    template: `%s | ${shopInfo.name}`,
  },
  description:
    "ร้านกาแฟคั่วเอง ชงสดทุกแก้ว ดูบรรยากาศร้าน รีวิว เวลาเปิดปิด และสั่งเมนูกาแฟหรือเมล็ดกาแฟออนไลน์",
};

export const viewport: Viewport = {
  themeColor: "#fbf5eb",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${plexSansThai.variable} ${notoSerifThai.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          ข้ามไปที่เนื้อหาหลัก
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
