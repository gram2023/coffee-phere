import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ReviewForm } from "@/components/admin/review-form";
import { ProtectedPage } from "@/components/auth/protected-page";

export const metadata: Metadata = { title: "เพิ่มรีวิว" };

export default function NewReviewPage() {
  return (
    <ProtectedPage returnTo="/admin/home/reviews/new" roles={["admin"]}>
      {() => (
        <>
          <AdminPageHeader
            title="เพิ่มรีวิว"
            back={{ href: "/admin/home/reviews", label: "กลับไปรายการรีวิว" }}
          />
          <ReviewForm review={null} />
        </>
      )}
    </ProtectedPage>
  );
}
