import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard, AuthFormSkeleton, OrDivider } from "@/components/auth/auth-card";
import { GoogleSignInForm } from "@/components/auth/google-sign-in";
import { RegisterForm } from "@/components/auth/register-form";
import { SupabaseConfigNotice } from "@/components/auth/supabase-config-notice";
import { safeNextPath } from "@/lib/auth/routes";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = { title: "สมัครสมาชิก" };

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <AuthCard
      title="สมัครสมาชิก"
      description="สมัครด้วยบัญชี Gmail เพื่อสั่งเมนูกาแฟและเมล็ดกาแฟออนไลน์"
    >
      <Suspense fallback={<AuthFormSkeleton />}>
        <RegisterContent searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function RegisterContent({
  searchParams,
}: {
  searchParams: PageProps<"/register">["searchParams"];
}) {
  const params = await searchParams;
  const next = safeNextPath(firstParam(params.next));
  const loginHref = next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`;

  return (
    <div className="space-y-5">
      <SupabaseConfigNotice />
      <GoogleSignInForm next={next} label="สมัครด้วย Google" />
      <OrDivider />
      <RegisterForm next={next} />
      <p className="text-center text-sm text-muted-foreground">
        มีบัญชีแล้ว?{" "}
        <Link
          href={loginHref}
          className="rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          เข้าสู่ระบบ
        </Link>
      </p>
    </div>
  );
}
