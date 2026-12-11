import Link from "next/link";
import { EyeOff, Plus } from "lucide-react";

import { AdminHomeNav } from "@/components/admin/admin-home-nav";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AvailabilityToggle } from "@/components/admin/availability-toggle";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { FormMessage } from "@/components/auth/form-message";
import { StarRating } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import { deleteReview, setReviewVisibility } from "@/lib/admin/home-actions";
import { getAdminReviews } from "@/lib/admin/queries";
import { reviewFromRow } from "@/lib/shop-data";
import type { ShopReviewRow } from "@/lib/supabase/database.types";

const BACK = { href: "/admin", label: "หลังร้าน" };

export async function ReviewAdminList({ saved }: { saved?: string }) {
  let reviews: ShopReviewRow[];
  try {
    reviews = await getAdminReviews();
  } catch (error) {
    console.error(error);
    return (
      <>
        <AdminPageHeader title="จัดการหน้าแรก" back={BACK} />
        <AdminHomeNav current="/admin/home/reviews" />
        <div className="page-shell pb-16">
          <FormMessage tone="error">โหลดรีวิวไม่สำเร็จ กรุณารีเฟรชหน้านี้อีกครั้ง</FormMessage>
        </div>
      </>
    );
  }

  const visibleCount = reviews.filter((review) => review.is_visible).length;

  return (
    <>
      <AdminPageHeader
        title="จัดการหน้าแรก"
        description={`รีวิวทั้งหมด ${reviews.length} รายการ แสดงในหน้าแรก ${visibleCount} รายการ`}
        back={BACK}
        action={
          <Button asChild className="h-11 gap-2 px-5 text-base">
            <Link href="/admin/home/reviews/new">
              <Plus className="size-5" aria-hidden="true" />
              เพิ่มรีวิว
            </Link>
          </Button>
        }
      />
      <AdminHomeNav current="/admin/home/reviews" />
      <div className="page-shell space-y-4 pb-16">
        {saved ? <FormMessage tone="success">บันทึกรีวิวของ “{saved}” แล้ว</FormMessage> : null}
        {reviews.length === 0 ? (
          <p className="rounded-2xl border border-dashed bg-card px-5 py-8 text-center text-muted-foreground">
            ยังไม่มีรีวิว กด “เพิ่มรีวิว” เพื่อเริ่ม
          </p>
        ) : (
          <ul className="divide-y rounded-2xl border bg-card">
            {reviews.map((row) => {
              const review = reviewFromRow(row);
              return (
                <li key={row.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <StarRating value={review.stars} />
                      {!row.is_visible ? (
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground">
                          <EyeOff className="size-4" aria-hidden="true" />
                          ซ่อนอยู่
                        </span>
                      ) : null}
                    </div>
                    <p className="line-clamp-3 leading-relaxed">{review.content}</p>
                    <p className="text-sm text-muted-foreground">
                      {review.reviewerName}
                      {review.visitedOn ? ` มาเมื่อ ${review.visitedOn}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-start gap-2 sm:justify-end">
                    <Button asChild variant="outline" className="h-11 px-4">
                      <Link href={`/admin/home/reviews/${row.id}`}>แก้ไข</Link>
                    </Button>
                    <AvailabilityToggle
                      id={row.id}
                      available={row.is_visible}
                      action={setReviewVisibility}
                      turnOffLabel="ซ่อน"
                      turnOnLabel="แสดง"
                    />
                    <DeleteDialog
                      id={row.id}
                      name={`รีวิวของ ${row.reviewer_name}`}
                      action={deleteReview}
                      description="ลบแล้วกู้คืนไม่ได้ ถ้าแค่ไม่อยากให้แสดงชั่วคราว ให้กด “ซ่อน” แทน"
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
