import { SectionHeading } from "@/components/home/section-heading";
import { StarRating } from "@/components/star-rating";
import { averageStars, shopReviews } from "@/lib/shop-data";

export function ReviewsSection() {
  const average = averageStars(shopReviews);

  return (
    <section aria-labelledby="reviews-title" className="py-16 md:py-24">
      <div className="page-shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="reviews-title"
            eyebrow="รีวิวจากลูกค้า"
            title="เสียงจากคนที่แวะมา"
          />
          {shopReviews.length > 0 ? (
            <div className="flex items-center gap-4 self-start rounded-xl border bg-card px-5 py-4 md:self-auto">
              <p className="font-heading text-4xl font-semibold leading-none">
                {average.toFixed(1)}
              </p>
              <div>
                <StarRating value={average} />
                <p className="mt-1 text-sm text-muted-foreground">
                  คะแนนเฉลี่ยจาก {shopReviews.length} รีวิว
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {shopReviews.length === 0 ? (
          <p className="mt-10 rounded-xl border border-dashed bg-card px-5 py-8 text-center text-muted-foreground">
            ยังไม่มีรีวิว แวะมาลองชิมแล้วเล่าให้เราฟังนะ
          </p>
        ) : (
          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {shopReviews.map((review) => (
              <li key={review.id}>
                <figure className="flex h-full flex-col rounded-xl border bg-card p-5 md:p-6">
                  <StarRating value={review.stars} />
                  <blockquote className="mt-3 flex-1 text-base leading-relaxed">
                    <p>“{review.content}”</p>
                  </blockquote>
                  <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-semibold">{review.reviewerName}</span>
                    <span className="text-muted-foreground">
                      มาเมื่อ {review.visitedOn}
                    </span>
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
