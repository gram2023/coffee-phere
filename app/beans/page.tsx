import type { Metadata } from "next";

import { ProtectedPage } from "@/components/auth/protected-page";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "เมล็ดกาแฟ" };

// หน้าชั่วคราวสำหรับทดสอบระบบสิทธิ์ (Phase 2) จะทำหน้าจริงใน Phase 3
export default function BeansPage() {
  return (
    <ProtectedPage returnTo="/beans">
      {(user) => (
        <ComingSoon
          user={user}
          title="เมล็ดกาแฟ"
          phase="Phase 3"
          description="เมล็ดกาแฟคั่วของร้าน บอกชนิด แหล่งปลูก ระดับการคั่ว และขนาดบรรจุ"
          audience="ลูกค้าที่ล็อกอินแล้ว"
        />
      )}
    </ProtectedPage>
  );
}
