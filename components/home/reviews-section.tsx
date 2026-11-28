import { SectionHeading } from "@/components/home/section-heading";
import { StarRating } from "@/components/star-rating";
import { averageStars, type ShopReview } from "@/lib/shop-data";

export function ReviewsSection({ reviews }: { reviews: ShopReview[] }) {
  const average = averageStars(reviews);

  return (
    <section aria-labelledby="reviews-title" className="py-16 md:py-24">
      <div className="page-shell">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <SectionHeading id="reviews-title" title="เสียงจากคนที่แวะมา" />
          {reviews.length > 0 ? (
            <p className="flex items-center gap-3 text-muted-foreground">
              <StarRating value={average} />
              <span>
                เฉลี่ย <span className="font-semibold text-foreground">{average.toFixed(1)}</span>{" "}
                จาก {reviews.length} รีวิว
              </span>
            </p>
          ) : null}
        </div>

        {reviews.length === 0 ? (
          <p className="mt-10 border-t py-8 text-muted-foreground">
            ยังไม่มีรีวิว แวะมาลองชิมแล้วเล่าให้เราฟังได้เลย
          </p>
        ) : (
          // รายการรีวิวคั่นด้วยเส้น ไม่ใช้การ์ดซ้ำ ๆ
          <ul className="mt-10 grid md:grid-cols-2 md:gap-x-12">
            {reviews.map((review) => (
              <li key={review.id} className="border-t border-border py-6">
                <figure>
                  <StarRating value={review.stars} />
                  <blockquote className="mt-3 text-base leading-relaxed">
                    <p>{review.content}</p>
                  </blockquote>
                  <figcaption className="mt-3 flex flex-wrap gap-x-3 text-sm">
                    <span className="font-semibold">{review.reviewerName}</span>
                    {review.visitedOn ? (
                      <span className="text-muted-foreground">มาเมื่อ {review.visitedOn}</span>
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
