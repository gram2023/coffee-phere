import { Suspense } from "react";
import Link from "next/link";

import { ActiveMobileNav, MobileNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import type { NavUser } from "@/lib/auth/roles";
import { loginLink } from "@/lib/site-nav";
import { getCurrentUser } from "@/lib/auth/user";

/**
 * ส่วนขวาของแถบเมนูที่ขึ้นกับการล็อกอิน
 * ยังไม่ล็อกอิน: ปุ่มเข้าสู่ระบบ (จอใหญ่) / ล็อกอินแล้ว: ทุกอย่างอยู่ในเมนูพับ (ทุกขนาดจอ)
 * อ่าน cookie จึงต้องอยู่ใน <Suspense> ส่วนอื่นของหน้ายังโหลดเร็วแบบ static ได้
 */
export async function HeaderAccount() {
  const user = await getCurrentUser();
  // ส่งให้ฝั่งเบราว์เซอร์แค่ชื่อกับสิทธิ์ ไม่ส่งอีเมลหรือ id
  const navUser: NavUser | null = user ? { name: user.name, role: user.role } : null;

  return (
    <>
      {navUser ? null : (
        <Button asChild variant="outline" className="hidden h-11 px-4 text-sm md:inline-flex">
          <Link href={loginLink.href}>{loginLink.label}</Link>
        </Button>
      )}
      <Suspense fallback={<MobileNav pathname={null} user={navUser} />}>
        <ActiveMobileNav user={navUser} />
      </Suspense>
    </>
  );
}

/** แสดงระหว่างรอเช็กการล็อกอิน (สั้นมาก) */
export function HeaderAccountFallback() {
  return (
    <>
      <div className="hidden h-10 w-28 animate-pulse rounded-lg bg-muted md:block" aria-hidden="true" />
      <MobileNav pathname={null} user={null} />
    </>
  );
}
