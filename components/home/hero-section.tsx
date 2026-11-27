import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";

import { HeroScene } from "@/components/illustrations/hero-scene";
import { PhraseText } from "@/components/phrase-text";
import { Button } from "@/components/ui/button";
import { averageStars, shopInfo, shopReviews } from "@/lib/shop-data";

export function HeroSection() {
  const rating = averageStars(shopReviews);
  const weekdayHours = shopInfo.openHours[0];

  return (
    <section
      aria-labelledby="hero-title"
      className="bg-espresso text-espresso-foreground"
    >
      <div className="page-shell grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-espresso-foreground/20 px-3 py-1 text-sm text-crema">
            <span className="size-1.5 rounded-full bg-crema" aria-hidden="true" />
            ร้านกาแฟคั่วเอง เปิดทุกวัน
          </p>
          <h1
            id="hero-title"
            className="mt-5 font-heading text-4xl font-semibold leading-snug sm:text-5xl lg:text-6xl"
          >
            <PhraseText text={shopInfo.taglinePhrases} />
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-espresso-foreground/80 sm:text-lg">
            ชงสดทุกแก้วจากเมล็ดที่เราคั่วเองในร้าน มานั่งชิล นั่งทำงาน
            หรือสั่งกลับบ้านก็ได้ สมัครสมาชิกเพื่อสั่งเมนูและเมล็ดกาแฟออนไลน์
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="h-12 bg-crema px-6 text-base text-espresso hover:bg-crema/90"
            >
              <Link href="/menu">
                ดูเมนูกาแฟ
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-espresso-foreground/30 bg-transparent px-6 text-base text-espresso-foreground hover:bg-espresso-foreground/10 hover:text-espresso-foreground"
            >
              <Link href="/beans">เลือกซื้อเมล็ดกาแฟ</Link>
            </Button>
          </div>

          {/* flex-wrap: ถ้าจอแคบจนวางคู่กันไม่พอ ช่องเวลาเปิดร้านจะลงไปอีกแถว */}
          <dl className="mt-10 flex max-w-md flex-wrap gap-x-10 gap-y-5 border-t border-espresso-foreground/15 pt-6">
            <div>
              <dt className="text-sm text-espresso-foreground/80">
                คะแนนรีวิวเฉลี่ย
              </dt>
              <dd className="mt-1 flex items-center gap-2 font-heading text-2xl font-semibold">
                {rating.toFixed(1)}
                <Star className="size-5 fill-star text-star" aria-hidden="true" />
                <span className="sr-only">จาก 5 ดาว</span>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-espresso-foreground/80">
                เปิดวัน{weekdayHours.days}
              </dt>
              <dd className="mt-1 whitespace-nowrap font-heading text-2xl font-semibold">
                {weekdayHours.time}
              </dd>
            </div>
          </dl>
        </div>

        <div className="overflow-hidden rounded-2xl ring-1 ring-espresso-foreground/10">
          <HeroScene className="aspect-4/3 w-full" />
        </div>
      </div>
    </section>
  );
}
