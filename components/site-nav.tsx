"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { signOut } from "@/lib/auth/actions";
import { backOfficeLink, ROLE_LABELS, type NavUser } from "@/lib/auth/roles";
import { isActivePath, loginLink, mainNav, myOrdersLink, type NavItem } from "@/lib/site-nav";
import { cn } from "@/lib/utils";

type NavProps = {
  /** null = ยังไม่รู้ว่าอยู่หน้าไหน (ใช้ตอน prerender) จะแสดงลิงก์แบบไม่ไฮไลต์ */
  pathname: string | null;
};

type MobileNavProps = NavProps & {
  /** null = ยังไม่ล็อกอิน */
  user: NavUser | null;
};

/** เมนูแนวนอนสำหรับจอตั้งแต่แท็บเล็ตขึ้นไป */
export function DesktopNav({ pathname }: NavProps) {
  return (
    <nav aria-label="เมนูหลัก" className="ml-6 hidden md:block">
      <ul className="flex items-center gap-1">
        {mainNav.map((item) => {
          const active = isActivePath(item.href, pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-10 items-center rounded-md px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "text-foreground after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * ปุ่มเมนูพับ (แฮมเบอร์เกอร์) เปิดแผงเมนูจากด้านขวา
 * มือถือ: ทุกคน / จอใหญ่: เฉพาะคนที่ล็อกอินแล้ว (รวมออร์เดอร์ หลังร้าน ชื่อ และออกจากระบบไว้ในนี้)
 */
export function MobileNav({ pathname, user }: MobileNavProps) {
  const extraLink = user ? backOfficeLink(user.role) : null;
  const links: NavItem[] = [
    ...mainNav,
    ...(user ? [myOrdersLink] : []),
    ...(extraLink ? [extraLink] : []),
  ];

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className={cn("size-11", !user && "md:hidden")}
          aria-label="เปิดเมนู"
        >
          <Menu className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[85%] max-w-xs bg-background">
        <SheetHeader className="border-b">
          <SheetTitle className="text-lg font-semibold">เมนู</SheetTitle>
          <SheetDescription className="sr-only">
            ลิงก์ไปยังหน้าต่าง ๆ ของร้าน
          </SheetDescription>
        </SheetHeader>
        {/* ชื่อไม่ซ้ำกับเมนูแนวนอน เพราะบนจอใหญ่ทั้งสองอันโผล่พร้อมกันได้ */}
        <nav aria-label="เมนูทั้งหมด" className="px-2">
          <ul className="flex flex-col gap-1">
            {links.map((item) => {
              const active = isActivePath(item.href, pathname);
              return (
                <li key={item.href}>
                  <SheetClose asChild>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-12 items-center rounded-lg px-3 text-base outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                        active
                          ? "bg-secondary font-semibold text-foreground"
                          : "text-foreground hover:bg-muted",
                      )}
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                </li>
              );
            })}
          </ul>
        </nav>
        <SheetFooter className="border-t">
          {user ? (
            <>
              <p className="flex items-center gap-2 text-sm">
                <UserRound className="size-4 shrink-0 text-shutter" aria-hidden="true" />
                <span className="min-w-0 truncate font-medium">{user.name}</span>
                <span className="shrink-0 text-muted-foreground">
                  ({ROLE_LABELS[user.role]})
                </span>
              </p>
              <form action={signOut}>
                <Button type="submit" variant="outline" className="h-11 w-full gap-2 text-base">
                  <LogOut aria-hidden="true" />
                  ออกจากระบบ
                </Button>
              </form>
            </>
          ) : (
            <>
              <SheetClose asChild>
                <Button asChild className="h-11 w-full text-base">
                  <Link href={loginLink.href}>{loginLink.label}</Link>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button asChild variant="outline" className="h-11 w-full text-base">
                  <Link href="/register">สมัครสมาชิก</Link>
                </Button>
              </SheetClose>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

/** อ่าน URL ปัจจุบันเพื่อไฮไลต์เมนู ต้องครอบด้วย <Suspense> (ดู site-header.tsx) */
export function ActiveDesktopNav() {
  const pathname = usePathname();
  return <DesktopNav pathname={pathname} />;
}

export function ActiveMobileNav({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  return <MobileNav pathname={pathname} user={user} />;
}
