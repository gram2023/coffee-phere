import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard, AuthFormSkeleton, OrDivider } from "@/components/auth/auth-card";
import { FormMessage } from "@/components/auth/form-message";
import { GoogleSignInForm } from "@/components/auth/google-sign-in";
import { LoginForm } from "@/components/auth/login-form";
import { SupabaseConfigNotice } from "@/components/auth/supabase-config-notice";
import { safeNextPath } from "@/lib/auth/routes";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

// ข้อความ error ที่ส่งมากับ ?error= (จาก /auth/callback หรือปุ่ม Google)
const CALLBACK_ERRORS = new Map<string, string>([
  ["google", "เข้าสู่ระบบด้วย Google ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"],
  ["gmail_only", "ร้านรับเฉพาะบัญชี @gmail.com กรุณาเลือกบัญชี Gmail"],
  [
    "link",
    "ลิงก์ไม่ถูกต้องหรือหมดอายุแล้ว ถ้าเพิ่งกดยืนยันอีเมล ลองเข้าสู่ระบบได้เลย หรือขอลิงก์ใหม่อีกครั้ง",
  ],
  ["callback", "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"],
  ["config", "ระบบสมาชิกยังไม่พร้อมใช้งาน (ยังไม่ได้เชื่อม Supabase)"],
]);

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthCard
      title="เข้าสู่ระบบ"
      description="เข้าสู่ระบบเพื่อดูเมนู สั่งกาแฟ และติดตามออร์เดอร์ของคุณ"
    >
      {/* searchParams รู้ค่าตอนเปิดหน้าเท่านั้น จึงต้องอยู่ใน Suspense */}
      <Suspense fallback={<AuthFormSkeleton />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const params = await searchParams;
  const next = safeNextPath(firstParam(params.next));
  const errorMessage = CALLBACK_ERRORS.get(firstParam(params.error) ?? "");
  const registerHref = next === "/" ? "/register" : `/register?next=${encodeURIComponent(next)}`;

  return (
    <div className="space-y-5">
      <SupabaseConfigNotice />
      {errorMessage ? <FormMessage tone="error">{errorMessage}</FormMessage> : null}
      <GoogleSignInForm next={next} label="เข้าสู่ระบบด้วย Google" />
      <OrDivider />
      <LoginForm next={next} />
      <p className="text-center text-sm text-muted-foreground">
        ยังไม่มีบัญชี?{" "}
        <Link
          href={registerHref}
          className="rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          สมัครสมาชิก
        </Link>
      </p>
    </div>
  );
}
