import { Flame, Mountain, Wifi, type LucideIcon } from "lucide-react";

import { SectionHeading } from "@/components/home/section-heading";
import type { HighlightIcon, ShopHighlight } from "@/lib/shop-data";

const HIGHLIGHT_ICONS: Record<HighlightIcon, LucideIcon> = {
  flame: Flame,
  mountain: Mountain,
  wifi: Wifi,
};

/** "ทำไมต้องร้านเรา": จุดเด่นที่แอดมินกรอก (สูงสุด 3 ข้อ) เป็นกล่องไอคอน ไม่มีจุดเด่น = ไม่แสดง */
export function WhyUsSection({ highlights }: { highlights: ShopHighlight[] }) {
  if (highlights.length === 0) return null;

  return (
    <section aria-labelledby="why-us-title" className="bg-card py-16 md:py-24">
      <div className="page-shell">
        <SectionHeading id="why-us-title" title="ทำไมต้องร้านเรา" className="mx-auto text-center" />
        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {highlights.map((item) => {
            const Icon = HIGHLIGHT_ICONS[item.icon];
            return (
              <li key={item.title} className="rounded-2xl bg-secondary px-6 py-8 text-center">
                <span
                  aria-hidden="true"
                  className="mx-auto grid size-14 place-items-center rounded-full border-2 border-primary"
                >
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-semibold leading-snug">{item.title}</h3>
                {item.description ? (
                  <p className="mt-2 leading-relaxed text-muted-foreground">{item.description}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
