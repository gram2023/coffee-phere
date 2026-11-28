import type { Metadata } from "next";

import { BeanAdminList } from "@/components/admin/bean-admin-list";
import { ProtectedPage } from "@/components/auth/protected-page";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = { title: "จัดการเมล็ดกาแฟ" };

export default function AdminBeansPage({ searchParams }: PageProps<"/admin/beans">) {
  return (
    <ProtectedPage returnTo="/admin/beans" roles={["admin"]}>
      {() => <BeansAdminContent searchParams={searchParams} />}
    </ProtectedPage>
  );
}

async function BeansAdminContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/beans">["searchParams"];
}) {
  const params = await searchParams;
  const saved = firstParam(params.saved)?.slice(0, 80);
  return <BeanAdminList saved={saved} />;
}
