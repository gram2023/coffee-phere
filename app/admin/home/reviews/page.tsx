import type { Metadata } from "next";

import { ReviewAdminList } from "@/components/admin/review-admin-list";
import { ProtectedPage } from "@/components/auth/protected-page";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = { title: "จัดการรีวิว" };

export default function AdminReviewsPage({ searchParams }: PageProps<"/admin/home/reviews">) {
  return (
    <ProtectedPage returnTo="/admin/home/reviews" roles={["admin"]}>
      {() => <ReviewsContent searchParams={searchParams} />}
    </ProtectedPage>
  );
}

async function ReviewsContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/home/reviews">["searchParams"];
}) {
  const params = await searchParams;
  const saved = firstParam(params.saved)?.slice(0, 60);
  return <ReviewAdminList saved={saved} />;
}
