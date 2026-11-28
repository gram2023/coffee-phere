import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { BeanForm } from "@/components/admin/bean-form";
import { ProtectedPage } from "@/components/auth/protected-page";

export const metadata: Metadata = { title: "เพิ่มเมล็ดกาแฟ" };

export default function NewBeanPage() {
  return (
    <ProtectedPage returnTo="/admin/beans/new" roles={["admin"]}>
      {() => (
        <>
          <AdminPageHeader
            title="เพิ่มเมล็ดกาแฟ"
            back={{ href: "/admin/beans", label: "กลับไปรายการเมล็ดกาแฟ" }}
          />
          <BeanForm bean={null} imageUrl={null} />
        </>
      )}
    </ProtectedPage>
  );
}
