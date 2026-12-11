import type { ReactNode } from "react";
import Image from "next/image";

import { GalleryScene } from "@/components/illustrations/gallery-scenes";
import { SectionHeading } from "@/components/home/section-heading";
import { ILLUSTRATED_GALLERY, type GalleryPhoto } from "@/lib/shop-data";
import { cn } from "@/lib/utils";

type Tile = { id: string; caption: string; content: ReactNode };

export function GallerySection({ photos }: { photos: GalleryPhoto[] }) {
  // ยังไม่มีรูปจริง → ใช้ภาพวาด
  const tiles: Tile[] =
    photos.length > 0
      ? photos.map((photo, index) => ({
          id: photo.id,
          caption: photo.caption,
          content: (
            <Image
              src={photo.url}
              alt={photo.caption}
              fill
              sizes={
                index === 0
                  ? "(min-width: 768px) 50vw, 80vw"
                  : "(min-width: 768px) 25vw, 80vw"
              }
              className="object-cover"
            />
          ),
        }))
      : ILLUSTRATED_GALLERY.map((item) => ({
          id: item.id,
          caption: item.caption,
          content: <GalleryScene scene={item.scene} className="daylight-art h-full w-full" />,
        }));

  return (
    <section aria-labelledby="gallery-title" className="py-16 md:py-24">
      <div className="page-shell">
        <SectionHeading
          id="gallery-title"
          title={["มุมโปรดที่ลูกค้า", "ชอบมานั่ง"]}
          description="มีทั้งโต๊ะริมหน้าต่าง ที่นั่งหน้าบาร์ และสวนเล็ก ๆ หลังร้าน เลือกมุมที่ชอบได้เลย"
        />
        {tiles.length > 1 ? (
          <p className="mt-6 text-sm text-muted-foreground md:hidden">ปัดซ้ายเพื่อดูรูปเพิ่ม</p>
        ) : null}

        {/* มือถือ: เลื่อนแนวนอนทีละรูป / จอ md ขึ้นไป: กริดรูปใหญ่ 1 + รูปเล็ก */}
        <ul
          tabIndex={0}
          aria-label="รูปบรรยากาศในร้าน"
          className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:mt-10 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 md:pb-0"
        >
          {tiles.map((tile, index) => (
            <li
              key={tile.id}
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
                  {tile.content}
                </div>
                <figcaption className="absolute inset-x-3 bottom-3 rounded-md bg-background/90 px-3 py-2 text-sm font-medium text-foreground backdrop-blur-sm">
                  {tile.caption}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
