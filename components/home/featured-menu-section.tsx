import Link from "next/link";

import { ScrollRow } from "@/components/home/scroll-row";
import { SectionHeading } from "@/components/home/section-heading";
import { MenuProductCard } from "@/components/menu/menu-product-card";
import { Button } from "@/components/ui/button";
import type { MenuItemRow } from "@/lib/supabase/database.types";

/** เมนูแนะนำบนหน้าแรก: 6 เมนูแรกที่ยังขาย (ลำดับเดียวกับหน้าเมนู) ใส่ตะกร้าได้จากหน้าแรกเลย */
export function FeaturedMenuSection({ items }: { items: MenuItemRow[] }) {
  const featured = items.filter((item) => item.is_available).slice(0, 6);
  if (featured.length === 0) return null;

  return (
    <section aria-labelledby="featured-menu-title" className="py-12 md:py-16">
      <div className="page-shell">
        <SectionHeading
          id="featured-menu-title"
          title="เมนูแนะนำ"
          description="ชงสดจากเมล็ดที่คั่วในร้าน กดใส่ตะกร้าได้เลย"
          className="mx-auto text-center"
        />
        <ScrollRow label="เมนูแนะนำ" className="mt-8 [&>li]:w-[64%] sm:[&>li]:w-[40%] md:[&>li]:w-[31%] lg:[&>li]:w-[23%]">
          {featured.map((item) => (
            <MenuProductCard key={item.id} item={item} />
          ))}
        </ScrollRow>
        <div className="mt-6 text-center">
          <Button asChild variant="outline" size="lg">
            <Link href="/menu">ดูเมนูทั้งหมด</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
