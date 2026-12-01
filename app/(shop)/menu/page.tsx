import type { Metadata } from "next";

import { ProtectedPage } from "@/components/auth/protected-page";
import { MenuCatalog } from "@/components/menu/menu-catalog";

export const metadata: Metadata = { title: "เมนูเครื่องดื่ม" };

export default function MenuPage() {
  return <ProtectedPage returnTo="/menu">{() => <MenuCatalog />}</ProtectedPage>;
}
