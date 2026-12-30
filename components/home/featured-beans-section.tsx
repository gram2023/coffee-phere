import Link from "next/link";

import { BeanProductCard } from "@/components/beans/bean-product-card";
import { ScrollRow } from "@/components/home/scroll-row";
import { SectionHeading } from "@/components/home/section-heading";
import { Button } from "@/components/ui/button";
import { beanStockStatus } from "@/lib/catalog";
import type { CoffeeBeanRow } from "@/lib/supabase/database.types";

/** เมล็ดกาแฟบนหน้าแรก: 4 รายการแรกที่ยังมีของ (ลำดับเดียวกับหน้าเมล็ดกาแฟ) ไม่มี = ไม่แสดง */
export function FeaturedBeansSection({ beans }: { beans: CoffeeBeanRow[] }) {
  const featured = beans.filter((bean) => beanStockStatus(bean) !== "out").slice(0, 4);
  if (featured.length === 0) return null;

  return (
    <section aria-labelledby="featured-beans-title" className="py-12 md:py-16">
      <div className="page-shell grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-12">
        <div>
          <SectionHeading
            id="featured-beans-title"
            title={["หอมถึงบ้าน", "ทุกเช้า"]}
            description="เมล็ดที่คั่วในร้าน ซื้อกลับไปชงเองได้ที่บ้าน"
          />
          <Button asChild size="lg" className="mt-6">
            <Link href="/beans">ดูเมล็ดกาแฟทั้งหมด</Link>
          </Button>
        </div>
        {/* min-w-0: ให้แถวเลื่อนในช่องของตัวเอง ไม่ดันกริดกว้างเกินจอ */}
        <div className="min-w-0">
          <ScrollRow
            label="เมล็ดกาแฟ"
            className="lg:mx-0 lg:scroll-px-0 lg:justify-start lg:px-0 [&>li]:w-[64%] sm:[&>li]:w-[40%] md:[&>li]:w-[31%] lg:[&>li]:w-[36%]"
          >
            {featured.map((bean) => (
              <BeanProductCard key={bean.id} bean={bean} />
            ))}
          </ScrollRow>
        </div>
      </div>
    </section>
  );
}
