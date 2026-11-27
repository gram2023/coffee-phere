import { Suspense } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import {
  ActiveDesktopNav,
  ActiveMobileNav,
  DesktopNav,
  MobileNav,
} from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { cartLink, loginLink } from "@/lib/site-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="page-shell flex h-16 items-center gap-2">
        <BrandLogo />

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
          <Button asChild className="hidden h-10 px-4 text-sm md:inline-flex">
            <Link href={loginLink.href}>{loginLink.label}</Link>
          </Button>
          <Suspense fallback={<MobileNav pathname={null} />}>
            <ActiveMobileNav />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
