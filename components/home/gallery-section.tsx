import Image from "next/image";

import { SectionHeading } from "@/components/home/section-heading";
import type { GalleryPhoto } from "@/lib/shop-data";
import { cn } from "@/lib/utils";

export function GallerySection({ photos }: { photos: GalleryPhoto[] }) {
  // ยังไม่มีรูปจริงของร้าน → ไม่แสดงส่วนนี้ (ภาพวาดแทนรูปจริงทำให้ดูเหมือนเว็บยังไม่เสร็จ)
  if (photos.length === 0) return null;

  return (
    <section aria-labelledby="gallery-title" className="py-16 md:py-24">
      <div className="page-shell">
        <SectionHeading
          id="gallery-title"
          title={["มุมโปรดที่ลูกค้า", "ชอบมานั่ง"]}
          description="มีทั้งโต๊ะริมหน้าต่าง ที่นั่งหน้าบาร์ และสวนเล็ก ๆ หลังร้าน เลือกมุมที่ชอบได้เลย"
        />
        {photos.length > 1 ? (
          <p className="mt-6 text-sm text-muted-foreground md:hidden">ปัดซ้ายเพื่อดูรูปเพิ่ม</p>
        ) : null}

        {/* มือถือ: เลื่อนแนวนอนทีละรูป / จอ md ขึ้นไป: กริดรูปใหญ่ 1 + รูปเล็ก */}
        <ul
          tabIndex={0}
          aria-label="รูปบรรยากาศในร้าน"
          className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:mt-10 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 md:pb-0"
        >
          {photos.map((photo, index) => (
            <li
              key={photo.id}
              className={cn(
                "w-[80%] shrink-0 snap-start sm:w-[45%] md:w-auto",
                index === 0 && "md:col-span-2 md:row-span-2",
              )}
            >
              <figure className="relative h-full overflow-hidden rounded-lg bg-muted">
                <div
                  className={cn(
                    "relative aspect-4/3 w-full",
                    index === 0 && "md:aspect-auto md:h-full",
                  )}
                >
                  <Image
                    src={photo.url}
                    alt={photo.caption}
                    fill
                    // กรอบ 4:3 ครอปรูปแนวนอนที่กว้างกว่า ต้องใช้รูปกว้างกว่ากรอบ ~1.35 เท่า ไม่งั้นเบลอ
                    sizes={index === 0 ? "(min-width: 768px) 67vw, 100vw" : "(min-width: 768px) 34vw, 100vw"}
                    className="object-cover"
                  />
                </div>
                <figcaption className="absolute inset-x-3 bottom-3 rounded-md bg-background/90 px-3 py-2 text-sm font-medium text-foreground">
                  {photo.caption}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
