import { Suspense } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { CartNavLink } from "@/components/cart/cart-nav-link";
import { HeaderAccount, HeaderAccountFallback } from "@/components/header-account";
import { ActiveDesktopNav, DesktopNav } from "@/components/site-nav";
import { getShopInfo } from "@/lib/data/shop";

export async function SiteHeader() {
  const shop = await getShopInfo();

  return (
    <header className="dark-surface sticky top-0 z-40 bg-background/95 backdrop-blur-md">
      {/* แถบเต็มความกว้างจอ (ไม่จำกัดความกว้างแบบ page-shell) โลโก้ชิดซ้าย ปุ่มชิดขวา ขอบเท่า page-shell */}
      <div className="flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8">
        <BrandLogo name={shop.name} logoUrl={shop.logoUrl} />

        {/*
          usePathname ต้องอยู่ใน Suspense เพราะเปิด cacheComponents ไว้
          (หน้าที่มี [id] เช่น /orders/[id] จะรู้ URL ตอนเปิดหน้าเท่านั้น)
        */}
        <Suspense fallback={<DesktopNav pathname={null} />}>
          <ActiveDesktopNav />
        </Suspense>

        <div className="ml-auto flex items-center gap-1 md:gap-2">
          <CartNavLink />
          {/* สถานะล็อกอินอ่านจาก cookie ตอนเปิดหน้า จึงแยกโหลดใน Suspense */}
          <Suspense fallback={<HeaderAccountFallback />}>
            <HeaderAccount />
          </Suspense>
        </div>
      </div>
      {/* ลายไม้ฉลุใต้ชายคาแบบบ้านวงศ์บุรี ลายประจำร้าน */}
      <div aria-hidden="true" className="fretwork" />
    </header>
  );
}
