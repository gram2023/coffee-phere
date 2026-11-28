import type { Metadata } from "next";

import { AdminHomeNav } from "@/components/admin/admin-home-nav";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PaymentSettingsForm } from "@/components/admin/payment-settings-form";
import { FormMessage } from "@/components/auth/form-message";
import { ProtectedPage } from "@/components/auth/protected-page";
import { getAdminShopSettings } from "@/lib/admin/queries";
import type { ShopSettingsRow } from "@/lib/supabase/database.types";

export const metadata: Metadata = { title: "ชำระเงินและจัดส่ง" };

const BACK = { href: "/admin", label: "หลังร้าน" };

export default function AdminPaymentSettingsPage() {
  return (
    <ProtectedPage returnTo="/admin/home/payment" roles={["admin"]}>
      {() => <PaymentSettingsContent />}
    </ProtectedPage>
  );
}

async function PaymentSettingsContent() {
  let settings: ShopSettingsRow | null = null;
  let failed = false;
  try {
    settings = await getAdminShopSettings();
  } catch (error) {
    console.error(error);
    failed = true;
  }

  return (
    <>
      <AdminPageHeader
        title="จัดการหน้าแรก"
        description="เบอร์พร้อมเพย์ใช้สร้าง QR ตามยอดของแต่ละออร์เดอร์ ค่าส่งบวกเพิ่มเมื่อลูกค้าเลือกจัดส่ง"
        back={BACK}
      />
      <AdminHomeNav current="/admin/home/payment" />
      {failed || !settings ? (
        <div className="page-shell max-w-2xl pb-16">
          <FormMessage tone="error">
            {failed
              ? "โหลดการตั้งค่าไม่สำเร็จ กรุณารีเฟรชหน้านี้อีกครั้ง"
              : "ยังไม่มีตารางการตั้งค่า กรุณารันไฟล์ supabase/migrations/0003_orders_payments.sql ก่อน"}
          </FormMessage>
        </div>
      ) : (
        <PaymentSettingsForm settings={settings} />
      )}
    </>
  );
}
