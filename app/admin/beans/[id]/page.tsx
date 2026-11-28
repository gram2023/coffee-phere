import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { BeanForm } from "@/components/admin/bean-form";
import { ProtectedPage } from "@/components/auth/protected-page";
import { getAdminBean } from "@/lib/admin/queries";
import { publicImageUrl } from "@/lib/storage";

export const metadata: Metadata = { title: "แก้ไขเมล็ดกาแฟ" };

export default function EditBeanPage({ params }: PageProps<"/admin/beans/[id]">) {
  return (
    <ProtectedPage returnTo="/admin/beans" roles={["admin"]}>
      {() => <EditBeanContent params={params} />}
    </ProtectedPage>
  );
}

async function EditBeanContent({ params }: { params: PageProps<"/admin/beans/[id]">["params"] }) {
  const { id } = await params;
  const bean = await getAdminBean(id);
  if (!bean) notFound();

  return (
    <>
      <AdminPageHeader
        title={`แก้ไข “${bean.name}”`}
        back={{ href: "/admin/beans", label: "กลับไปรายการเมล็ดกาแฟ" }}
      />
      <BeanForm bean={bean} imageUrl={publicImageUrl("beans", bean.image_path)} />
    </>
  );
}
