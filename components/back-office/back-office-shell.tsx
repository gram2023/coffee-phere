import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Coffee, LogOut, Store } from "lucide-react";

import { BackOfficeTabs } from "@/components/back-office/back-office-tabs";
import { signOut } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/auth/user";
import { getShopInfo } from "@/lib/data/shop";
import { backOfficeNav } from "@/lib/site-nav";

/**
 * โครงหน้าหลังร้าน (/admin, /staff): แถบสีไม้สักเข้มของตัวเอง แยกจากหน้าร้านชัดเจน
 * ไม่มีเมนูกาแฟ/ตะกร้าของลูกค้า มีปุ่ม "ไปหน้าร้าน" แทน
 */
export function BackOfficeShell({ children }: { children: ReactNode }) {
  return (
    <>
      {/* อ่าน cookie เพื่อรู้สิทธิ์ (แท็บของแอดมินกับพนักงานไม่เท่ากัน) จึงต้องอยู่ใน Suspense */}
      <Suspense fallback={<div aria-hidden="true" className="h-14 bg-teak" />}>
        <BackOfficeHeader />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </>
  );
}

async function BackOfficeHeader() {
  const [user, shop] = await Promise.all([getCurrentUser(), getShopInfo()]);
  const tabs = backOfficeNav(user?.role);
  const home = user?.role === "admin" ? "/admin" : "/staff";

  return (
    <header className="dark-surface sticky top-0 z-40 bg-teak text-teak-foreground">
      {/* เต็มความกว้างจอเหมือนแถบหน้าร้าน (ขอบเท่า page-shell) */}
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href={home}
          className="flex min-w-0 items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-teak-gold/70"
        >
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-rose text-teak">
            <Coffee className="size-4" />
          </span>
          <span className="font-heading text-lg font-semibold">หลังร้าน</span>
          <span className="hidden truncate text-sm text-teak-foreground/70 sm:inline">{shop.name}</span>
        </Link>

        <div className="ml-auto flex items-center gap-1">
          <Link
            href="/"
            className="flex h-11 items-center gap-2 rounded-md px-3 text-sm outline-none hover:bg-teak-foreground/10 focus-visible:ring-3 focus-visible:ring-teak-gold/70"
          >
            <Store className="size-5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">ไปหน้าร้าน</span>
          </Link>
          {user ? (
            <span className="hidden max-w-32 truncate px-2 text-sm text-teak-foreground/80 md:inline">{user.name}</span>
          ) : null}
          <form action={signOut}>
            <button
              type="submit"
              aria-label="ออกจากระบบ"
              title="ออกจากระบบ"
              className="grid size-11 place-items-center rounded-md outline-none hover:bg-teak-foreground/10 focus-visible:ring-3 focus-visible:ring-teak-gold/70"
            >
              <LogOut className="size-5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
      {/* พนักงานมีหน้าเดียว ไม่ต้องมีแถบแท็บ */}
      {tabs.length > 1 ? <BackOfficeTabs items={tabs} /> : null}
      {/* ลายไม้ฉลุทองแบบเดียวกับแถบหน้าร้าน แยกแถบออกจากพื้นหลังสีเข้ม */}
      <div aria-hidden="true" className="fretwork" />
    </header>
  );
}
