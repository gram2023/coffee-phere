import Image from "next/image";
import Link from "next/link";

import { HeroScene } from "@/components/illustrations/hero-scene";
import { PhraseText } from "@/components/phrase-text";
import { Button } from "@/components/ui/button";
import type { ShopInfo } from "@/lib/shop-data";

export function HeroSection({ shop }: { shop: ShopInfo }) {
  return (
    <section aria-labelledby="hero-title" className="bg-background text-foreground">
      <div className="page-shell grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
        <div>
          <h1
            id="hero-title"
            className="font-heading text-4xl font-semibold leading-snug sm:text-5xl lg:text-6xl"
          >
            <PhraseText text={shop.tagline} />
          </h1>
          {shop.heroText ? (
            <p className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg">{shop.heroText}</p>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-13 px-6 text-[17px]">
              <Link href="/menu">ดูเมนูกาแฟ</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-13 px-6 text-[17px]"
            >
              <Link href="/beans">เลือกซื้อเมล็ดกาแฟ</Link>
            </Button>
          </div>
        </div>

        <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg ring-1 ring-border">
          {shop.heroImageUrl ? (
            // รูปใหญ่สุดของหน้าแรก (LCP) ให้โหลดทันที
            <Image
              src={shop.heroImageUrl}
              alt={`บรรยากาศร้าน ${shop.name}`}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              loading="eager"
              fetchPriority="high"
              className="object-cover"
            />
          ) : (
            <HeroScene className="h-full w-full" />
          )}
        </div>
      </div>
    </section>
  );
}
