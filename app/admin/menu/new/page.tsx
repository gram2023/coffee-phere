import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { MenuItemForm } from "@/components/admin/menu-item-form";
import { ProtectedPage } from "@/components/auth/protected-page";
import { getMenuCategories } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "เพิ่มเมนู" };

export default function NewMenuItemPage() {
  return (
    <ProtectedPage returnTo="/admin/menu/new" roles={["admin"]}>
      {() => <NewMenuItemContent />}
    </ProtectedPage>
  );
}

async function NewMenuItemContent() {
  const categories = await getMenuCategories();
  return (
    <>
      <AdminPageHeader title="เพิ่มเมนู" back={{ href: "/admin/menu", label: "กลับไปรายการเมนู" }} />
      <MenuItemForm item={null} categories={categories} imageUrl={null} />
    </>
  );
}
