import { Suspense } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { HeaderAccount, HeaderAccountFallback } from "@/components/header-account";
import { ActiveDesktopNav, DesktopNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { getShopInfo } from "@/lib/data/shop";
import { cartLink } from "@/lib/site-nav";

export async function SiteHeader() {
  const shop = await getShopInfo();

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md">
      <div className="page-shell flex h-16 items-center gap-2">
        <BrandLogo name={shop.name} />

        {/*
          usePathname ต้องอยู่ใน Suspense เพราะเปิด cacheComponents ไว้
          (หน้าที่มี [id] เช่น /orders/[id] จะรู้ URL ตอนเปิดหน้าเท่านั้น)
        */}
        <Suspense fallback={<DesktopNav pathname={null} />}>
          <ActiveDesktopNav />
        </Suspense>

        <div className="ml-auto flex items-center gap-1 md:gap-2">
          <Button asChild variant="ghost" className="h-11 gap-2 px-3 text-sm">
            <Link href={cartLink.href}>
              <ShoppingBag className="size-5" aria-hidden="true" />
              <span className="sr-only lg:not-sr-only">{cartLink.label}</span>
            </Link>
          </Button>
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
