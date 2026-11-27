import type { Metadata } from "next";

import { ProtectedPage } from "@/components/auth/protected-page";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "ออร์เดอร์ของฉัน" };

// หน้าชั่วคราวสำหรับทดสอบระบบสิทธิ์ (Phase 2) จะทำหน้าจริงใน Phase 4–5
export default function OrdersPage() {
  return (
    <ProtectedPage returnTo="/orders">
      {(user) => (
        <ComingSoon
          user={user}
          title="ออร์เดอร์ของฉัน"
          phase="Phase 4–5"
          description="ประวัติการสั่งซื้อและสถานะออร์เดอร์แบบเรียลไทม์"
          audience="ลูกค้าที่ล็อกอินแล้ว (เห็นเฉพาะออร์เดอร์ของตัวเอง)"
        />
      )}
    </ProtectedPage>
  );
}
