import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { ResetRequestForm } from "@/components/auth/reset-request-form";
import { SupabaseConfigNotice } from "@/components/auth/supabase-config-notice";
import { UpdatePasswordForm } from "@/components/auth/update-password-form";
import { getCurrentUser } from "@/lib/auth/user";

export const metadata: Metadata = { title: "ตั้งรหัสผ่านใหม่" };

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

/**
 * ยังไม่ล็อกอิน → ขอลิงก์ทางอีเมล
 * ล็อกอินแล้ว (เช่น เพิ่งกดลิงก์จากอีเมล ซึ่งระบบล็อกอินให้ชั่วคราว) → ตั้งรหัสใหม่
 */
async function ResetPasswordContent() {
  const user = await getCurrentUser();

  if (user) {
    return (
      <AuthCard title="ตั้งรหัสผ่านใหม่" description={`สำหรับบัญชี ${user.email}`}>
        <UpdatePasswordForm />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="ลืมรหัสผ่าน"
      description="กรอกอีเมลที่ใช้สมัคร เราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้"
    >
      <div className="space-y-5">
        <SupabaseConfigNotice />
        <ResetRequestForm />
      </div>
    </AuthCard>
  );
}
