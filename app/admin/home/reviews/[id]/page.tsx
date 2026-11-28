import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ReviewForm } from "@/components/admin/review-form";
import { ProtectedPage } from "@/components/auth/protected-page";
import { getAdminReview } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "แก้ไขรีวิว" };

export default function EditReviewPage({ params }: PageProps<"/admin/home/reviews/[id]">) {
  return (
    <ProtectedPage returnTo="/admin/home/reviews" roles={["admin"]}>
      {() => <EditReviewContent params={params} />}
    </ProtectedPage>
  );
}

async function EditReviewContent({
  params,
}: {
  params: PageProps<"/admin/home/reviews/[id]">["params"];
}) {
  const { id } = await params;
  const review = await getAdminReview(id);
  if (!review) notFound();

  return (
    <>
      <AdminPageHeader
        title={`แก้ไขรีวิวของ “${review.reviewer_name}”`}
        back={{ href: "/admin/home/reviews", label: "กลับไปรายการรีวิว" }}
      />
      <ReviewForm review={review} />
    </>
  );
}
