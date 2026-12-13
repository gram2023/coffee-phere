"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { StarRating } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import type { ShopReview } from "@/lib/shop-data";

/** รีวิวทีละรายการ เลื่อนด้วยปุ่มเท่านั้น (ไม่เลื่อนเอง) มีรายการเดียว = ไม่มีปุ่ม */
export function ReviewCarousel({ reviews }: { reviews: ShopReview[] }) {
  const [index, setIndex] = useState(0);
  const review = reviews[index] ?? reviews[0];
  if (!review) return null;
  const many = reviews.length > 1;
  const go = (step: number) => setIndex((current) => (current + step + reviews.length) % reviews.length);

  return (
    <div className="mx-auto mt-10 max-w-2xl">
      <figure className="rounded-2xl border border-border bg-card px-6 py-8 text-center sm:px-10">
        <StarRating value={review.stars} />
        <blockquote className="mt-4 text-lg leading-relaxed">
          <p>“{review.content}”</p>
        </blockquote>
        <figcaption className="mt-4 text-sm">
          <span className="font-semibold">{review.reviewerName}</span>
          {review.visitedOn ? <span className="ml-2 text-muted-foreground">มาเมื่อ {review.visitedOn}</span> : null}
        </figcaption>
      </figure>
      {many ? (
        <div className="mt-5 flex items-center justify-center gap-4">
          <Button type="button" variant="outline" size="icon" aria-label="รีวิวก่อนหน้า" onClick={() => go(-1)}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </Button>
          <p aria-live="polite" className="min-w-14 text-center text-sm tabular-nums text-muted-foreground">
            {index + 1} / {reviews.length}
          </p>
          <Button type="button" variant="outline" size="icon" aria-label="รีวิวถัดไป" onClick={() => go(1)}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
