import { Suspense } from "react";
import Link from "next/link";
import { LogOut, ReceiptText, UserRound } from "lucide-react";

import { ActiveMobileNav, MobileNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { backOfficeLink, ROLE_LABELS, type NavUser } from "@/lib/auth/roles";
import { loginLink, myOrdersLink } from "@/lib/site-nav";
import { getCurrentUser } from "@/lib/auth/user";

/**
 * ส่วนขวาของแถบเมนูที่ขึ้นกับการล็อกอิน (ชื่อผู้ใช้ / ปุ่มเข้าสู่ระบบ / เมนูมือถือ)
 * อ่าน cookie จึงต้องอยู่ใน <Suspense> ส่วนอื่นของหน้ายังโหลดเร็วแบบ static ได้
 */
export async function HeaderAccount() {
  const user = await getCurrentUser();
  // ส่งให้ฝั่งเบราว์เซอร์แค่ชื่อกับสิทธิ์ ไม่ส่งอีเมลหรือ id
  const navUser: NavUser | null = user ? { name: user.name, role: user.role } : null;

  return (
    <>
      {navUser ? (
        <DesktopAccount user={navUser} />
      ) : (
        <Button asChild className="hidden h-10 px-4 text-sm md:inline-flex">
          <Link href={loginLink.href}>{loginLink.label}</Link>
        </Button>
      )}
      <Suspense fallback={<MobileNav pathname={null} user={navUser} />}>
        <ActiveMobileNav user={navUser} />
      </Suspense>
    </>
  );
}

function DesktopAccount({ user }: { user: NavUser }) {
  const extraLink = backOfficeLink(user.role);

  return (
    <div className="hidden items-center gap-1 md:flex">
      <Button asChild variant="ghost" className="h-10 gap-2 px-3 text-sm">
        <Link href={myOrdersLink.href}>
          <ReceiptText className="size-5" aria-hidden="true" />
          <span className="sr-only lg:not-sr-only">{myOrdersLink.label}</span>
        </Link>
      </Button>
      {extraLink ? (
        <Button asChild variant="outline" className="h-10 px-3 text-sm">
          <Link href={extraLink.href}>{extraLink.label}</Link>
        </Button>
      ) : null}
      <p
        className="flex items-center gap-2 px-2 text-sm"
        title={`${user.name} (${ROLE_LABELS[user.role]})`}
      >
        <UserRound className="size-5 shrink-0 text-shutter" aria-hidden="true" />
        <span className="hidden max-w-32 truncate font-medium lg:inline">{user.name}</span>
        <span className="sr-only lg:hidden">{user.name}</span>
      </p>
      <form action={signOut}>
        <Button
          type="submit"
          variant="ghost"
          className="size-10 p-0"
          aria-label="ออกจากระบบ"
          title="ออกจากระบบ"
        >
          <LogOut className="size-5" aria-hidden="true" />
        </Button>
      </form>
    </div>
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
