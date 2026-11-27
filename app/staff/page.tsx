import type { Metadata } from "next";

import { ProtectedPage } from "@/components/auth/protected-page";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "จอออร์เดอร์พนักงาน" };

// หน้าชั่วคราวสำหรับทดสอบระบบสิทธิ์ (Phase 2) จะทำหน้าจริงใน Phase 5
export default function StaffPage() {
  return (
    <ProtectedPage returnTo="/staff" roles={["staff", "admin"]}>
      {(user) => (
        <ComingSoon
          user={user}
          title="จอออร์เดอร์พนักงาน"
          phase="Phase 5"
          description="ออร์เดอร์ใหม่เด้งขึ้นทันทีพร้อมเสียงเตือน ตรวจสลิป และเปลี่ยนสถานะออร์เดอร์"
          audience="พนักงาน และแอดมิน"
        />
      )}
    </ProtectedPage>
  );
}
