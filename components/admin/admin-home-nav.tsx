import Link from "next/link";

import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin/home", label: "ข้อมูลร้าน" },
  { href: "/admin/home/gallery", label: "รูปบรรยากาศ" },
  { href: "/admin/home/reviews", label: "รีวิว" },
  { href: "/admin/home/payment", label: "ชำระเงินและจัดส่ง" },
] as const;

export type AdminHomeTab = (typeof TABS)[number]["href"];

/** แท็บย่อยของ "จัดการหน้าแรก" (เป็นลิงก์ธรรมดา แต่ละแท็บคือคนละหน้า) */
export function AdminHomeNav({ current }: { current: AdminHomeTab }) {
  return (
    <nav aria-label="ส่วนของหน้าแรก" className="page-shell pb-6">
      <ul className="flex gap-1 overflow-x-auto border-b">
        {TABS.map((tab) => {
          const active = tab.href === current;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex h-11 items-center whitespace-nowrap border-b-2 px-4 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
