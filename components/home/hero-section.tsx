import Image from "next/image";
import Link from "next/link";

import { CupLineArt } from "@/components/illustrations/cup-line-art";
import { PhraseText } from "@/components/phrase-text";
import { Button } from "@/components/ui/button";
import type { ShopInfo } from "@/lib/shop-data";

/**
 * ส่วนบนของหน้าแรก: พื้นส้มไล่พีช สโลแกนตัวใหญ่ รูปร้านอยู่ขวา (มือถืออยู่ใต้ข้อความ)
 * ไม่วางตัวหนังสือทับรูป จึงอ่านออกกับทุกรูป · ยังไม่มีรูป = ภาพลายเส้นแก้วกาแฟ
 */
export function HeroSection({ shop }: { shop: ShopInfo }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="tomato-surface relative overflow-hidden bg-linear-to-b from-tomato to-rose"
    >
      <div className="page-shell pt-12 pb-10 md:pt-16 lg:flex lg:min-h-[min(44rem,calc(100svh-var(--header-height)))] lg:items-center lg:py-16">
        <div className="lg:w-1/2 lg:pr-8">
          <h1
            id="hero-title"
            className="font-heading text-[clamp(3rem,15vw,7.5rem)] font-extrabold leading-[1.15] lg:text-[clamp(5rem,8.5vw,8rem)]"
          >
            <PhraseText text={shop.tagline} />
          </h1>
          {shop.heroText ? (
            <p className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg">{shop.heroText}</p>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/menu">ดูเมนูกาแฟ</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent">
              <Link href="/beans">เลือกซื้อเมล็ดกาแฟ</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
        {shop.heroBackgroundUrl ? (
          // ขอบรูปไล่จางเข้าหาสีพื้น: มือถือจางด้านบน จอใหญ่จางด้านซ้าย
          <div className="relative aspect-4/3 mask-t-from-75% lg:aspect-auto lg:h-full lg:mask-t-from-100% lg:mask-l-from-60%">
            {/* รูปใหญ่สุดของหน้า (ตกแต่ง) จึงโหลดก่อน */}
            <Image
              src={shop.heroBackgroundUrl}
              alt=""
              fill
              // จอใหญ่กรอบเกือบจัตุรัสครอปรูปแนวนอน ต้องใช้รูปกว้างกว่ากรอบ ไม่งั้นเบลอ
              sizes="(min-width: 1024px) 80vw, 100vw"
              loading="eager"
              fetchPriority="high"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="grid h-full place-items-center pb-10 lg:py-16">
            <CupLineArt className="h-72 w-auto sm:h-96 lg:h-full lg:max-h-[32rem]" />
          </div>
        )}
        {/* ตรากลม (ตกแต่ง ข้อมูลเดียวกับข้อความแนะนำร้าน) */}
        <p
          aria-hidden="true"
          className="absolute bottom-6 left-6 grid size-28 rotate-12 place-items-center rounded-full bg-stamp text-center font-heading text-2xl font-extrabold leading-tight sm:size-36 sm:text-3xl lg:bottom-12 lg:left-[8%]"
        >
          <span>
            คั่วเอง
            <br />
            ชงสด
          </span>
        </p>
      </div>
    </section>
  );
}
