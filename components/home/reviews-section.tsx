import { SectionHeading } from "@/components/home/section-heading";
import { StarRating } from "@/components/star-rating";
import type { ShopReview } from "@/lib/shop-data";

/** รีวิว 3 รายการแรกเรียงกัน (ไม่แสดงคะแนนเฉลี่ย: รีวิวมาจากแอดมินกรอก ไม่ใช่ค่าเฉลี่ยของลูกค้าทั้งหมด) */
export function ReviewsSection({ reviews }: { reviews: ShopReview[] }) {
  return (
    <section aria-labelledby="reviews-title" className="py-12 md:py-16">
      <div className="page-shell">
        <SectionHeading id="reviews-title" title="เสียงจากคนที่แวะมา" className="mx-auto text-center" />
        {reviews.length === 0 ? (
          <p className="mt-8 text-center text-muted-foreground">ยังไม่มีรีวิว แวะมาลองชิมแล้วเล่าให้เราฟังได้เลย</p>
        ) : (
          <ul className="mx-auto mt-10 flex max-w-6xl flex-col justify-center gap-10 md:flex-row md:gap-8">
            {reviews.slice(0, 3).map((review) => (
              <li key={review.id} className="max-w-xl flex-1 border-l border-foreground pl-5">
                <figure>
                  <StarRating value={review.stars} />
                  <blockquote className="mt-3 text-lg leading-relaxed">
                    <p>“{review.content}”</p>
                  </blockquote>
                  <figcaption className="mt-4 text-sm">
                    <span className="font-semibold">{review.reviewerName}</span>
                    {review.visitedOn ? (
                      <span className="block text-muted-foreground">มาเมื่อ {review.visitedOn}</span>
                    ) : null}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
