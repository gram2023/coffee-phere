import { TriangleAlert } from "lucide-react";

import type { RatingListItem } from "@/lib/admin/dashboard";
import { FULFILLMENT_LABELS, formatThaiDateTime } from "@/lib/orders/form";

/** คะแนนเท่านี้ลงมา มีป้ายให้ร้านตามดู */
const LOW_SCORE = 4;

/** คะแนนรายออร์เดอร์ ล่าสุดก่อน */
export function RatingList({ ratings }: { ratings: RatingListItem[] }) {
  return (
    <ul className="divide-y rounded-2xl border bg-card">
      {ratings.map((rating) => (
        <li key={rating.id} className="flex gap-4 p-4">
          <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg border bg-background">
            <span className="text-2xl leading-none font-semibold tabular-nums">{rating.score}</span>
            <span className="mt-0.5 text-xs text-muted-foreground">/10</span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-heading font-extrabold tabular-nums">{rating.orderNo ?? "ออร์เดอร์ที่ถูกลบ"}</span>
              {rating.customerName ? <span className="text-muted-foreground">{rating.customerName}</span> : null}
              {rating.score <= LOW_SCORE ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                  <TriangleAlert className="size-3.5" aria-hidden="true" />
                  คะแนนต่ำ
                </span>
              ) : null}
            </p>
            <p className="text-sm text-muted-foreground">
              {formatThaiDateTime(rating.createdAt)}
              {rating.fulfillment ? ` ${FULFILLMENT_LABELS[rating.fulfillment]}` : ""}
            </p>
            {rating.comment ? (
              <p className="mt-2 leading-relaxed whitespace-pre-line">{rating.comment}</p>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">ไม่ได้เขียนความคิดเห็น</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
