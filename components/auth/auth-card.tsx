import type { ReactNode } from "react";

type AuthCardProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
};

/** กรอบกลางจอสำหรับหน้าเข้าสู่ระบบ / สมัคร / ตั้งรหัสผ่าน */
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <div className="page-shell flex justify-center py-10 md:py-16">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 sm:p-8">
        <h1 className="font-heading text-4xl font-extrabold leading-tight sm:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

/** ตัวแทนระหว่างรอโหลดฟอร์ม (แสดงสั้น ๆ ตอนเปิดหน้า) */
export function AuthFormSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="กำลังโหลด">
      <div className="h-11 animate-pulse rounded-lg bg-muted" />
      <div className="h-px bg-border" />
      <div className="h-11 animate-pulse rounded-lg bg-muted" />
      <div className="h-11 animate-pulse rounded-lg bg-muted" />
      <div className="h-11 animate-pulse rounded-lg bg-primary/20" />
    </div>
  );
}

export function AuthCardSkeleton() {
  return (
    <AuthCard title="กำลังโหลด…">
      <AuthFormSkeleton />
    </AuthCard>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground">
      <span className="h-px flex-1 bg-border" aria-hidden="true" />
      หรือใช้อีเมล
      <span className="h-px flex-1 bg-border" aria-hidden="true" />
    </div>
  );
}
