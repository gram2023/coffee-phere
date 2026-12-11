import { Suspense, type ReactNode } from "react";

import { requireUser, type CurrentUser } from "@/lib/auth/user";
import type { AppRole } from "@/lib/supabase/database.types";

type ProtectedPageProps = {
  /** path ของหน้านี้ ใช้พากลับมาหลังล็อกอิน */
  returnTo: string;
  /** ว่าง = ลูกค้าที่ล็อกอินแล้วทุกคน */
  roles?: AppRole[];
  children: (user: CurrentUser) => ReactNode;
};

/**
 * ครอบเนื้อหาหน้าที่ต้องล็อกอิน: เช็กสิทธิ์ซ้ำในหน้าเอง (ไม่พึ่ง proxy.ts อย่างเดียว)
 * การอ่าน cookie ต้องอยู่ใน Suspense เพราะเปิด cacheComponents ไว้
 */
export function ProtectedPage(props: ProtectedPageProps) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate {...props} />
    </Suspense>
  );
}

async function Gate({ returnTo, roles, children }: ProtectedPageProps) {
  const user = await requireUser({ returnTo, roles });
  return children(user);
}

function PageSkeleton() {
  return (
    <div className="page-shell py-16" role="status" aria-label="กำลังโหลด">
      <div className="mx-auto max-w-xl space-y-4">
        <div className="mx-auto h-4 w-24 animate-pulse rounded bg-muted" />
        <div className="mx-auto h-9 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-24 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
