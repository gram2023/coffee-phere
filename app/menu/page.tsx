import type { Metadata } from "next";

import { ProtectedPage } from "@/components/auth/protected-page";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "เมนูกาแฟ" };

// หน้าชั่วคราวสำหรับทดสอบระบบสิทธิ์ (Phase 2) จะทำหน้าจริงใน Phase 3
export default function MenuPage() {
  return (
    <ProtectedPage returnTo="/menu">
      {(user) => (
        <ComingSoon
          user={user}
          title="เมนูกาแฟ"
          phase="Phase 3"
          description="รายการเมนูพร้อมรูป ราคา และตัวเลือก ร้อน/เย็น/ปั่น และระดับความหวาน"
          audience="ลูกค้าที่ล็อกอินแล้ว"
        />
      )}
    </ProtectedPage>
  );
}
