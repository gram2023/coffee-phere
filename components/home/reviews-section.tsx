import { ReviewCarousel } from "@/components/home/review-carousel";
import { SectionHeading } from "@/components/home/section-heading";
import type { ShopReview } from "@/lib/shop-data";

/** รีวิวทีละรายการ (ไม่แสดงคะแนนเฉลี่ย: รีวิวมาจากแอดมินกรอก ไม่ใช่ค่าเฉลี่ยของลูกค้าทั้งหมด) */
export function ReviewsSection({ reviews }: { reviews: ShopReview[] }) {
  return (
    <section aria-labelledby="reviews-title" className="py-16 md:py-24">
      <div className="page-shell">
        <SectionHeading id="reviews-title" title="เสียงจากคนที่แวะมา" className="mx-auto text-center" />
        {reviews.length === 0 ? (
          <p className="mt-8 text-center text-muted-foreground">ยังไม่มีรีวิว แวะมาลองชิมแล้วเล่าให้เราฟังได้เลย</p>
        ) : (
          <ReviewCarousel reviews={reviews} />
        )}
      </div>
    </section>
  );
}
