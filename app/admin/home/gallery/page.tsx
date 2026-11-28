import type { Metadata } from "next";

import { GalleryAdmin } from "@/components/admin/gallery-admin";
import { ProtectedPage } from "@/components/auth/protected-page";

export const metadata: Metadata = { title: "จัดการรูปบรรยากาศ" };

export default function AdminGalleryPage() {
  return (
    <ProtectedPage returnTo="/admin/home/gallery" roles={["admin"]}>
      {() => <GalleryAdmin />}
    </ProtectedPage>
  );
}
