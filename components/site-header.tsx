import { Suspense } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { CartNavLink } from "@/components/cart/cart-nav-link";
import { HeaderAccount, HeaderAccountFallback } from "@/components/header-account";
import { ActiveDesktopNav, DesktopNav } from "@/components/site-nav";
import { getShopInfo } from "@/lib/data/shop";

export async function SiteHeader() {
  const shop = await getShopInfo();

  return (
    <header className="tomato-surface sticky top-0 z-40">
      {/* แถบเต็มความกว้างจอ ขอบเท่า page-shell · มือถือ: โลโก้ซ้าย ปุ่มขวา · จอใหญ่: ลิงก์ซ้าย โลโก้กลาง ปุ่มขวา */}
      <div className="flex h-16 items-center gap-2 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-8">
        {/*
          usePathname ต้องอยู่ใน Suspense เพราะเปิด cacheComponents ไว้
          (หน้าที่มี [id] เช่น /orders/[id] จะรู้ URL ตอนเปิดหน้าเท่านั้น)
        */}
        <Suspense fallback={<DesktopNav pathname={null} />}>
          <ActiveDesktopNav />
        </Suspense>

        <BrandLogo name={shop.name} logoUrl={shop.logoUrl} />

        <div className="ml-auto flex items-center gap-1 md:gap-2">
          <CartNavLink />
          {/* สถานะล็อกอินอ่านจาก cookie ตอนเปิดหน้า จึงแยกโหลดใน Suspense */}
          <Suspense fallback={<HeaderAccountFallback />}>
            <HeaderAccount />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
