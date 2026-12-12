"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PendingSlipBadge } from "@/components/back-office/pending-slip-badge";
import { isActivePath, type BackOfficeNavItem } from "@/lib/site-nav";
import { cn } from "@/lib/utils";

/** แท็บของหลังร้าน บนมือถือเลื่อนซ้ายขวาได้ (เลื่อนเฉพาะแถบนี้ ไม่ใช่ทั้งหน้า) */
export function BackOfficeTabs({ items }: { items: BackOfficeNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="เมนูหลังร้าน" className="border-t border-teak-foreground/10">
      <ul className="flex gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
        {items.map((item) => {
          const active = item.exact ? pathname === item.href : isActivePath(item.href, pathname);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-11 items-center gap-2 px-3 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-teak-gold/70",
                  active
                    ? "font-semibold text-teak-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-teak-gold"
                    : "text-teak-foreground/75 hover:text-teak-foreground",
                )}
              >
                {item.label}
                {/* แท็บจอออร์เดอร์: จำนวนสลิปที่รอตรวจ อัปเดตสด */}
                {item.href === "/staff" ? <PendingSlipBadge /> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
