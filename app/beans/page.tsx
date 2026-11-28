import type { Metadata } from "next";

import { ProtectedPage } from "@/components/auth/protected-page";
import { BeanCatalog } from "@/components/beans/bean-catalog";

export const metadata: Metadata = { title: "เมล็ดกาแฟคั่ว" };

export default function BeansPage() {
  return <ProtectedPage returnTo="/beans">{() => <BeanCatalog />}</ProtectedPage>;
}
