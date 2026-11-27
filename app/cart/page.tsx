import type { Metadata } from "next";

import { ProtectedPage } from "@/components/auth/protected-page";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "ตะกร้าสินค้า" };

// หน้าชั่วคราวสำหรับทดสอบระบบสิทธิ์ (Phase 2) จะทำหน้าจริงใน Phase 4
export default function CartPage() {
  return (
    <ProtectedPage returnTo="/cart">
      {(user) => (
        <ComingSoon
          user={user}
          title="ตะกร้าสินค้า"
          phase="Phase 4"
          description="รวมเมนูและเมล็ดกาแฟที่เลือก แล้วเลือกรับที่ร้านหรือให้จัดส่ง"
          audience="ลูกค้าที่ล็อกอินแล้ว"
        />
      )}
    </ProtectedPage>
  );
}
