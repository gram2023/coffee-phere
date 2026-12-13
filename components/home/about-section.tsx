import Image from "next/image";

import { SectionHeading } from "@/components/home/section-heading";
import type { ShopInfo } from "@/lib/shop-data";

/** เกี่ยวกับร้าน: ข้อความแนะนำร้านซ้าย รูปร้านขวา (จุดเด่นแยกไปอยู่ใน WhyUsSection) */
export function AboutSection({ shop }: { shop: ShopInfo }) {
  if (shop.intro.length === 0 && !shop.heroImageUrl) return null;

  return (
    <section aria-labelledby="about-title" className="relative overflow-hidden bg-card py-16 md:py-24">
      {/* เมล็ดกาแฟตกแต่ง (ไม่ขยับ) */}
      <span aria-hidden="true" className="coffee-bean top-6 right-[5%] [--bean-rotate:40deg]" />
      <div className="page-shell grid gap-10 md:grid-cols-2 md:items-center md:gap-16">
        <div>
          <SectionHeading id="about-title" title="คั่วเอง ชงเอง ใส่ใจทุกแก้ว" />
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
            {shop.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
        {shop.heroImageUrl ? (
          <div className="relative aspect-4/3 overflow-hidden rounded-2xl">
            {/* กรอบ 4:3 ครอปรูปแนวนอนที่กว้างกว่า ต้องใช้รูปกว้างกว่ากรอบ ~1.35 เท่า ไม่งั้นเบลอ */}
            <Image
              src={shop.heroImageUrl}
              alt={`บรรยากาศร้าน ${shop.name}`}
              fill
              sizes="(min-width: 768px) 60vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
