import { GalleryScene } from "@/components/illustrations/gallery-scenes";
import { SectionHeading } from "@/components/home/section-heading";
import { galleryImages } from "@/lib/shop-data";
import { cn } from "@/lib/utils";

export function GallerySection() {
  return (
    <section aria-labelledby="gallery-title" className="py-16 md:py-24">
      <div className="page-shell">
        <SectionHeading
          id="gallery-title"
          eyebrow="บรรยากาศในร้าน"
          title={["มุมโปรดที่ลูกค้า", "ชอบมานั่ง"]}
          description="มีทั้งโต๊ะริมหน้าต่าง ที่นั่งหน้าบาร์ และสวนเล็ก ๆ หลังร้าน เลือกมุมที่ชอบได้เลย"
        />
        <p className="mt-6 text-sm text-muted-foreground md:hidden">
          ปัดซ้ายเพื่อดูรูปเพิ่ม
        </p>

        {/* มือถือ: เลื่อนแนวนอนทีละรูป / จอ md ขึ้นไป: กริดรูปใหญ่ 1 + รูปเล็ก 4 */}
        <ul
          tabIndex={0}
          aria-label="รูปบรรยากาศในร้าน"
          className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:mt-10 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 md:pb-0"
        >
          {galleryImages.map((image, index) => (
            <li
              key={image.id}
              className={cn(
                "w-[80%] shrink-0 snap-start sm:w-[45%] md:w-auto",
                index === 0 && "md:col-span-2 md:row-span-2",
              )}
            >
              <figure className="relative h-full overflow-hidden rounded-xl bg-muted">
                <GalleryScene
                  scene={image.scene}
                  className={cn(
                    "aspect-4/3 w-full",
                    index === 0 && "md:aspect-auto md:h-full",
                  )}
                />
                <figcaption className="absolute inset-x-3 bottom-3 rounded-lg bg-background/90 px-3 py-2 text-sm font-medium text-foreground backdrop-blur-sm">
                  {image.caption}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
