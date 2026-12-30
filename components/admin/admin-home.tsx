import { Suspense } from "react";
import Link from "next/link";
import {
  Bean,
  ChartColumn,
  ChevronRight,
  ClipboardList,
  Coffee,
  House,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminDashboard, AdminDashboardSkeleton } from "@/components/admin/dashboard/admin-dashboard";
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
    href: "/admin/home",
  },
  {
    title: "จอออร์เดอร์",
    description: "ดูและรับออร์เดอร์แบบเรียลไทม์",
    icon: ClipboardList,
    href: "/staff",
  },
  {
    title: "คะแนนจากลูกค้า",
    description: "คะแนนความพึงพอใจและความคิดเห็นรายออร์เดอร์",
    icon: ChartColumn,
    href: "/admin/ratings",
  },
  {
    title: "ผู้ใช้และสิทธิ์",
    description: "ตั้งพนักงานหรือแอดมิน",
    icon: UsersRound,
    href: "/admin/users",
  },
];

export function AdminHome({ user }: { user: CurrentUser }) {
  return (
    <>
      <AdminPageHeader title="หลังร้าน" description={`สวัสดี ${user.name}`} />
      <div className="page-shell space-y-10 pb-16">
        {/* ตัวเลขโหลดแยก ลิงก์จัดการร้านด้านล่างกดได้ทันทีไม่ต้องรอ */}
        <Suspense fallback={<AdminDashboardSkeleton />}>
          <AdminDashboard />
        </Suspense>

        <section aria-labelledby="admin-sections-title" className="space-y-3">
          <h2 id="admin-sections-title" className="font-heading text-xl font-extrabold">
            จัดการร้าน
          </h2>
          <ul className="divide-y rounded-2xl border bg-card">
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
        </section>
      </div>
    </>
  );
}

function SectionContent({ section }: { section: AdminSection }) {
  const Icon = section.icon;
  return (
    <>
      <Icon className="size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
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
