import Link from "next/link";

import { SectionHeading } from "@/components/home/section-heading";
import { MenuProductCard } from "@/components/menu/menu-product-card";
import { Button } from "@/components/ui/button";
import type { MenuItemRow } from "@/lib/supabase/database.types";

/** เมนูแนะนำบนหน้าแรก: 4 เมนูแรกที่ยังขาย (ลำดับเดียวกับหน้าเมนู) ใส่ตะกร้าได้จากหน้าแรกเลย */
export function FeaturedMenuSection({ items }: { items: MenuItemRow[] }) {
  const featured = items.filter((item) => item.is_available).slice(0, 4);
  if (featured.length === 0) return null;

  return (
    <section aria-labelledby="featured-menu-title" className="py-16 md:py-24">
      <div className="page-shell">
        <SectionHeading
          id="featured-menu-title"
          title="เมนูแนะนำ"
          description="ชงสดจากเมล็ดที่คั่วในร้าน กดใส่ตะกร้าได้เลย"
          className="mx-auto text-center"
        />
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {featured.map((item) => (
            <MenuProductCard key={item.id} item={item} />
          ))}
        </ul>
        <div className="mt-8 text-center">
          <Button asChild variant="outline" size="lg">
            <Link href="/menu">ดูเมนูทั้งหมด</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
