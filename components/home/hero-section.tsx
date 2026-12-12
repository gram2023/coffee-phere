import Image from "next/image";
import Link from "next/link";

import { HeroScene } from "@/components/illustrations/hero-scene";
import { PhraseText } from "@/components/phrase-text";
import { Button } from "@/components/ui/button";
import type { ShopInfo } from "@/lib/shop-data";

/** สโลแกนเป็นสองบรรทัด: วลีหลังช่องว่างสุดท้ายเป็นคำเน้น (ไม่มีช่องว่าง = ไม่มีคำเน้น) */
export function splitTagline(tagline: string): { lead: string; accent: string | null } {
  const text = tagline.trim();
  const at = text.lastIndexOf(" ");
  if (at === -1) return { lead: text, accent: null };
  return { lead: text.slice(0, at).trimEnd(), accent: text.slice(at + 1) };
}

export function HeroSection({ shop }: { shop: ShopInfo }) {
  const { lead, accent } = splitTagline(shop.tagline);

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-background text-foreground">
      {shop.heroBackgroundUrl ? (
        <>
          {/* รูปบรรยากาศร้านเต็มส่วนบน (ตกแต่ง) เป็นรูปใหญ่สุดของหน้า จึงโหลดก่อน */}
          <Image
            src={shop.heroBackgroundUrl}
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
            className="-z-10 object-cover"
          />
          {/*
            ไล่เฉดมืด: ใต้ตัวหนังสือมืด ≥ 85% (อ่านได้ 4.5:1 แม้รูปจะขาวล้วน ตรวจใน check-theme) ฝั่งกรอบซุ้มเห็นรูปร้าน
            มือถือไล่จากบนลงล่าง (ตัวหนังสืออยู่บน) จอใหญ่ไล่จากซ้ายไปขวา
          */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-linear-to-b from-background via-background/85 via-55% to-background/40 lg:bg-linear-to-r"
          />
        </>
      ) : null}
      <div className="page-shell grid items-center gap-10 py-10 md:py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-20">
        <div>
          <h1 id="hero-title" className="text-[34px] font-bold leading-tight sm:text-5xl lg:text-[54px]">
            <span className="block">
              <PhraseText text={lead} />
            </span>
            {accent ? (
              <span className="block font-heading font-semibold text-gold-light">
                <PhraseText text={accent} />
              </span>
            ) : null}
          </h1>
          {shop.heroText ? (
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {shop.heroText}
            </p>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/menu">ดูเมนูกาแฟ</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/beans">เลือกซื้อเมล็ดกาแฟ</Link>
            </Button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[320px] lg:max-w-[360px]">
          {/* กรอบซุ้มหน้าต่างเรือนไม้: บนครึ่งวงกลม (รัศมีตั้ง = ครึ่งความกว้าง = 40% ของความสูงที่ 4:5) ล่างมุมมน */}
          <div className="relative aspect-4/5 overflow-hidden rounded-[50%_50%_16px_16px/40%_40%_16px_16px] border-2 border-primary bg-secondary">
            {shop.heroImageUrl ? (
              // รูปใหญ่สุดของหน้าแรก (LCP) ให้โหลดทันที
              <Image
                src={shop.heroImageUrl}
                alt={`บรรยากาศร้าน ${shop.name}`}
                fill
                // กรอบแนวตั้ง 4:5 ครอปรูปแนวนอน: รูป 3:2 ต้องกว้างเกือบ 2 เท่าของกรอบถึงจะไม่ต้องขยาย (ไม่งั้นเบลอ)
                sizes="(min-width: 1024px) 720px, 640px"
                loading="eager"
                // ถ้ามีรูปพื้นหลัง รูปพื้นหลังเป็นรูปใหญ่สุดที่ต้องโหลดก่อน
                fetchPriority={shop.heroBackgroundUrl ? undefined : "high"}
                className="object-cover"
              />
            ) : (
              <HeroScene className="daylight-art h-full w-full" />
            )}
            {/* บานเฟี้ยมสองบานเปิดออกครั้งเดียวตอนโหลดหน้า (ของตกแต่ง กดทะลุได้) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
              <span className="shutter-leaf-left h-full w-1/2 border-r border-border" />
              <span className="shutter-leaf-right h-full w-1/2 border-l border-border" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
