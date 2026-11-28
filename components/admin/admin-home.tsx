import Link from "next/link";
import {
  Bean,
  ChartColumn,
  ChevronRight,
  ClipboardList,
  Coffee,
  House,
  type LucideIcon,
} from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import type { CurrentUser } from "@/lib/auth/user";

type AdminSection = {
  title: string;
  description: string;
  icon: LucideIcon;
  /** ไม่มี href = ยังไม่เปิดใช้ */
  href?: string;
  status?: string;
};

const SECTIONS: AdminSection[] = [
  {
    title: "เมนูเครื่องดื่ม",
    description: "เพิ่ม แก้ไข ลบ เปิด/ปิดขาย และอัปโหลดรูปเมนู",
    icon: Coffee,
    href: "/admin/menu",
  },
  {
    title: "เมล็ดกาแฟ",
    description: "ราคา สต็อก ระดับการคั่ว และรูปถุงเมล็ด",
    icon: Bean,
    href: "/admin/beans",
  },
  {
    title: "หน้าแรกของร้าน",
    description: "ข้อมูลร้าน รูปบรรยากาศ และรีวิว",
    icon: House,
    status: "กำลังทำในขั้นถัดไป",
  },
  {
    title: "จอออร์เดอร์",
    description: "ดูและรับออร์เดอร์แบบเรียลไทม์",
    icon: ClipboardList,
    href: "/staff",
  },
  {
    title: "ยอดขายและความพึงพอใจ",
    description: "สรุปยอดขายและคะแนนจากลูกค้า",
    icon: ChartColumn,
    status: "เปิดใช้ใน Phase 6",
  },
];

export function AdminHome({ user }: { user: CurrentUser }) {
  return (
    <>
      <AdminPageHeader title="หลังร้าน" description={`สวัสดี ${user.name} เลือกสิ่งที่ต้องการจัดการ`} />
      <div className="page-shell pb-16">
        <ul className="divide-y rounded-lg border bg-card">
          {SECTIONS.map((section) => (
            <li key={section.title}>
              {section.href ? (
                <Link
                  href={section.href}
                  className="flex items-center gap-4 p-4 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <SectionContent section={section} />
                  <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              ) : (
                <div className="flex items-center gap-4 p-4 opacity-70">
                  <SectionContent section={section} />
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function SectionContent({ section }: { section: AdminSection }) {
  const Icon = section.icon;
  return (
    <>
      <Icon className="size-6 shrink-0 text-teak-gold" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{section.title}</span>
        <span className="block text-sm text-muted-foreground">
          {section.description}
          {section.status ? ` (${section.status})` : null}
        </span>
      </span>
    </>
  );
}
