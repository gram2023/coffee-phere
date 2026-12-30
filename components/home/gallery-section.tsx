import Image from "next/image";

import { ScrollRow } from "@/components/home/scroll-row";
import { SectionHeading } from "@/components/home/section-heading";
import type { GalleryPhoto } from "@/lib/shop-data";

export function GallerySection({ photos }: { photos: GalleryPhoto[] }) {
  // ยังไม่มีรูปจริงของร้าน → ไม่แสดงส่วนนี้ (ภาพวาดแทนรูปจริงทำให้ดูเหมือนเว็บยังไม่เสร็จ)
  if (photos.length === 0) return null;

  return (
    <section aria-labelledby="gallery-title" className="py-12 md:py-16">
      <div className="page-shell">
        <SectionHeading
          id="gallery-title"
          title={["มุมโปรดที่ลูกค้า", "ชอบมานั่ง"]}
          description="มีทั้งโต๊ะริมหน้าต่าง ที่นั่งหน้าบาร์ และสวนเล็ก ๆ หลังร้าน เลือกมุมที่ชอบได้เลย"
          className="mx-auto text-center"
        />
        <ScrollRow
          label="รูปบรรยากาศในร้าน"
          className="mt-8 [&>li]:w-[72%] sm:[&>li]:w-[42%] md:[&>li]:w-[31%] lg:[&>li]:w-[23.5%]"
        >
          {photos.map((photo) => (
            <li key={photo.id}>
              <figure>
                <div className="relative aspect-3/4 overflow-hidden rounded-xl bg-muted">
                  {/* กรอบแนวตั้งครอปรูปแนวนอน ต้องใช้รูปกว้างกว่ากรอบ ~2.4 เท่า ไม่งั้นเบลอ */}
                  <Image
                    src={photo.url}
                    alt={photo.caption}
                    fill
                    sizes="(min-width: 1024px) 56vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2 text-sm text-muted-foreground">{photo.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ScrollRow>
      </div>
    </section>
  );
}
