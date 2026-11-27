import type { Metadata } from "next";

import { ProtectedPage } from "@/components/auth/protected-page";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "หลังร้าน (แอดมิน)" };

// หน้าชั่วคราวสำหรับทดสอบระบบสิทธิ์ (Phase 2) จะทำหน้าจริงใน Phase 3 และ 6
export default function AdminPage() {
  return (
    <ProtectedPage returnTo="/admin" roles={["admin"]}>
      {(user) => (
        <ComingSoon
          user={user}
          title="หลังร้าน (แอดมิน)"
          phase="Phase 3 และ 6"
          description="จัดการหน้าแรก เมนู เมล็ดกาแฟ ผู้ใช้ และดูยอดขายกับความพึงพอใจ"
          audience="แอดมินเท่านั้น"
        />
      )}
    </ProtectedPage>
  );
}
