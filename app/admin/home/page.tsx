import type { Metadata } from "next";

import { AdminHomeNav } from "@/components/admin/admin-home-nav";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ShopInfoForm } from "@/components/admin/shop-info-form";
import { FormMessage } from "@/components/auth/form-message";
import { ProtectedPage } from "@/components/auth/protected-page";
import { getAdminShopInfo } from "@/lib/admin/queries";
import { DEFAULT_SHOP_INFO, shopInfoFromRow } from "@/lib/shop-data";
import type { ShopInfoRow } from "@/lib/supabase/database.types";

export const metadata: Metadata = { title: "จัดการหน้าแรก" };

const BACK = { href: "/admin", label: "หลังร้าน" };

export default function AdminShopInfoPage() {
  return (
    <ProtectedPage returnTo="/admin/home" roles={["admin"]}>
      {() => <ShopInfoContent />}
    </ProtectedPage>
  );
}

async function ShopInfoContent() {
  let row: ShopInfoRow | null;
  try {
    row = await getAdminShopInfo();
  } catch (error) {
    console.error(error);
    return (
      <>
        <AdminPageHeader title="จัดการหน้าแรก" back={BACK} />
        <AdminHomeNav current="/admin/home" />
        <div className="page-shell pb-16">
          <FormMessage tone="error">โหลดข้อมูลร้านไม่สำเร็จ กรุณารีเฟรชหน้านี้อีกครั้ง</FormMessage>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="จัดการหน้าแรก"
        description="ข้อมูลร้านใช้ในหน้าแรก แถบเมนูด้านบน และส่วนท้ายของทุกหน้า"
        back={BACK}
      />
      <AdminHomeNav current="/admin/home" />
      {!row ? (
        <div className="page-shell max-w-2xl pb-4">
          <FormMessage tone="info">
            ยังไม่มีข้อมูลร้านในฐานข้อมูล ฟอร์มนี้เติมค่าตัวอย่างไว้ให้ กด “บันทึกข้อมูลร้าน” เพื่อสร้าง
          </FormMessage>
        </div>
      ) : null}
      <ShopInfoForm
        shop={row ? shopInfoFromRow(row) : DEFAULT_SHOP_INFO}
        heroImagePath={row?.hero_image_path ?? null}
        logoImagePath={row?.logo_image_path ?? null}
        heroBackgroundPath={row?.hero_background_path ?? null}
      />
    </>
  );
}
