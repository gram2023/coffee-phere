import type { Metadata } from "next";

import { MenuAdminList } from "@/components/admin/menu-admin-list";
import { ProtectedPage } from "@/components/auth/protected-page";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = { title: "จัดการเมนู" };

export default function AdminMenuPage({ searchParams }: PageProps<"/admin/menu">) {
  return (
    <ProtectedPage returnTo="/admin/menu" roles={["admin"]}>
      {() => <MenuAdminContent searchParams={searchParams} />}
    </ProtectedPage>
  );
}

async function MenuAdminContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/menu">["searchParams"];
}) {
  const params = await searchParams;
  // ชื่อเมนูที่เพิ่งบันทึก (ส่งมาหลังกดบันทึก) ใช้แสดงข้อความยืนยัน
  const saved = firstParam(params.saved)?.slice(0, 80);
  return <MenuAdminList saved={saved} />;
}
