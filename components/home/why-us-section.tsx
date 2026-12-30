import { Flame, Mountain, Wifi, type LucideIcon } from "lucide-react";

import type { HighlightIcon, ShopHighlight } from "@/lib/shop-data";

export const HIGHLIGHT_ICONS: Record<HighlightIcon, LucideIcon> = {
  flame: Flame,
  mountain: Mountain,
  wifi: Wifi,
};

/** จุดเด่นที่แอดมินกรอก (สูงสุด 3 ข้อ) เรียงใต้เส้นบาง ต่อจากส่วนเกี่ยวกับร้าน ไม่มีจุดเด่น = ไม่แสดง */
export function WhyUsSection({ highlights }: { highlights: ShopHighlight[] }) {
  if (highlights.length === 0) return null;

  return (
    <section aria-labelledby="why-us-title" className="pb-12 md:pb-16">
      <div className="page-shell">
        <h2 id="why-us-title" className="sr-only">
          ทำไมต้องร้านเรา
        </h2>
        <ul className="grid gap-8 sm:auto-cols-fr sm:grid-flow-col">
          {highlights.map((item) => {
            const Icon = HIGHLIGHT_ICONS[item.icon];
            return (
              <li key={item.title}>
                <Icon className="size-12" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-3 border-t border-foreground pt-3 font-heading text-2xl font-extrabold leading-snug">
                  {item.title}
                </h3>
                {item.description ? (
                  <p className="mt-1 leading-relaxed text-muted-foreground">{item.description}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
