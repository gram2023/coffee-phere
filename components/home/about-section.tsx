import Image from "next/image";

import { SectionHeading } from "@/components/home/section-heading";
import type { GalleryPhoto, ShopInfo } from "@/lib/shop-data";
import { cn } from "@/lib/utils";

/** สัดส่วนของรูปแต่ละช่อง (จอใหญ่เรียงแถวเดียวคละขนาด มือถือเป็นสองคอลัมน์) */
const PHOTO_SHAPES = [
  "aspect-4/3 md:flex-5",
  "aspect-3/4 md:flex-3",
  "aspect-square md:mt-16 md:flex-4",
  "aspect-3/4 md:flex-3",
];

/** เกี่ยวกับร้าน: หัวข้อและข้อความกลาง ตามด้วยรูปร้านกับรูปแกลเลอรี รวมไม่เกิน 4 รูป (ไม่มีรูป = ข้อความอย่างเดียว) */
export function AboutSection({ shop, photos }: { shop: ShopInfo; photos: GalleryPhoto[] }) {
  const pictures = [
    ...(shop.heroImageUrl ? [{ id: "shop", url: shop.heroImageUrl, caption: `บรรยากาศร้าน ${shop.name}` }] : []),
    ...photos,
  ].slice(0, PHOTO_SHAPES.length);
  if (shop.intro.length === 0 && pictures.length === 0) return null;
  const single = pictures.length === 1;

  return (
    <section aria-labelledby="about-title" className="pt-16 pb-10 md:pt-20">
      <div className="page-shell">
        <SectionHeading id="about-title" title="คั่วเอง ชงเอง ใส่ใจทุกแก้ว" className="mx-auto text-center" />
        <div className="mx-auto mt-5 max-w-2xl space-y-3 text-center text-base leading-relaxed text-muted-foreground">
          {shop.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {pictures.length > 0 ? (
          <ul
            className={cn(
              "mx-auto mt-10 gap-3 md:flex md:items-start md:gap-4",
              single ? "max-w-4xl" : "columns-2",
              pictures.length === 2 && "max-w-5xl",
            )}
          >
            {pictures.map((photo, index) => (
              <li
                key={photo.id}
                className={cn(
                  "relative mb-3 break-inside-avoid overflow-hidden rounded-xl md:mb-0",
                  single ? "aspect-video w-full" : PHOTO_SHAPES[index],
                )}
              >
                {/* กรอบแนวตั้งครอปรูปแนวนอน ต้องใช้รูปกว้างกว่ากรอบ ไม่งั้นเบลอ */}
                <Image src={photo.url} alt={photo.caption} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
