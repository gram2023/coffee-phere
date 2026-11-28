import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { MenuItemForm } from "@/components/admin/menu-item-form";
import { ProtectedPage } from "@/components/auth/protected-page";
import { getAdminMenuItem, getMenuCategories } from "@/lib/admin/queries";
import { publicImageUrl } from "@/lib/storage";

export const metadata: Metadata = { title: "แก้ไขเมนู" };

export default function EditMenuItemPage({ params }: PageProps<"/admin/menu/[id]">) {
  return (
    <ProtectedPage returnTo="/admin/menu" roles={["admin"]}>
      {() => <EditMenuItemContent params={params} />}
    </ProtectedPage>
  );
}

async function EditMenuItemContent({ params }: { params: PageProps<"/admin/menu/[id]">["params"] }) {
  const { id } = await params;
  const [item, categories] = await Promise.all([getAdminMenuItem(id), getMenuCategories()]);
  if (!item) notFound();

  return (
    <>
      <AdminPageHeader
        title={`แก้ไข “${item.name}”`}
        back={{ href: "/admin/menu", label: "กลับไปรายการเมนู" }}
      />
      <MenuItemForm
        item={item}
        categories={categories}
        imageUrl={publicImageUrl("menu", item.image_path)}
      />
    </>
  );
}
