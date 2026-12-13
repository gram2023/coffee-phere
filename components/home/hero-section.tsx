import Image from "next/image";
import Link from "next/link";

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

/**
 * ส่วนบนของหน้าแรกตามรูปตัวอย่าง: รูปบรรยากาศร้านเต็มจอ คำแรกของสโลแกนเป็นตัวเขียนลายมือขนาดใหญ่
 * แถบเข้ม (dark-surface) ต่อเนื่องกับแถบเมนู ไม่มีรูปพื้นหลัง = พื้นน้ำตาลเข้มกับเมล็ดกาแฟตกแต่ง
 */
export function HeroSection({ shop }: { shop: ShopInfo }) {
  const { lead, accent } = splitTagline(shop.tagline);

  return (
    <section aria-labelledby="hero-title" className="dark-surface relative isolate overflow-hidden">
      {shop.heroBackgroundUrl ? (
        <>
          {/* รูปใหญ่สุดของหน้า (ตกแต่ง) จึงโหลดก่อน */}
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
            ไล่เฉดน้ำตาลเข้ม: ใต้ตัวหนังสือทึบ ≥ 85% (อ่านได้ 4.5:1 แม้รูปจะขาวล้วน ตรวจใน check-theme ข้อ 19)
            มือถือไล่จากบนลงล่าง (ตัวหนังสืออยู่บน) จอใหญ่ไล่จากซ้ายไปขวา ฝั่งขวาเห็นรูปร้าน
          */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-linear-to-b from-teak via-teak/85 via-55% to-teak/30 lg:bg-linear-to-r"
          />
        </>
      ) : null}
      {/* เมล็ดกาแฟตกแต่ง (ไม่ขยับ) */}
      <span aria-hidden="true" className="coffee-bean right-[12%] bottom-10 [--bean-rotate:35deg]" />
      <span aria-hidden="true" className="coffee-bean right-[6%] bottom-24 [--bean-rotate:-20deg]" />

      <div className="page-shell py-20 md:py-28 lg:py-36">
        <div className="max-w-xl">
          <h1 id="hero-title">
            {/* ตัวเขียนลายมือ: ขนาดตามความกว้างจอ คำไทยไม่มีช่องว่างจึงต้องไม่ล้นจอ 360px */}
            <span className="block font-script text-[clamp(2.75rem,12vw,6.5rem)] leading-none text-gold-light">
              <PhraseText text={lead} />
            </span>
            {accent ? (
              <span className="mt-3 block text-2xl font-bold sm:text-3xl">
                <PhraseText text={accent} />
              </span>
            ) : null}
          </h1>
          {shop.heroText ? (
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">{shop.heroText}</p>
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
      </div>
    </section>
  );
}
