import type { Metadata } from "next";

import { AdminHome } from "@/components/admin/admin-home";
import { ProtectedPage } from "@/components/auth/protected-page";

export const metadata: Metadata = { title: "หลังร้าน" };

export default function AdminPage() {
  return (
    <ProtectedPage returnTo="/admin" roles={["admin"]}>
      {(user) => <AdminHome user={user} />}
    </ProtectedPage>
  );
}
