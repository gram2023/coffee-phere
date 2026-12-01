import { Flame, Mountain, Wifi, type LucideIcon } from "lucide-react";

import { SectionHeading } from "@/components/home/section-heading";
import type { HighlightIcon, ShopInfo } from "@/lib/shop-data";

const HIGHLIGHT_ICONS: Record<HighlightIcon, LucideIcon> = {
  flame: Flame,
  mountain: Mountain,
  wifi: Wifi,
};

export function AboutSection({ shop }: { shop: ShopInfo }) {
  if (shop.intro.length === 0 && shop.highlights.length === 0) return null;

  return (
    <section
      aria-labelledby="about-title"
      className="border-y border-border/70 bg-card py-16 md:py-24"
    >
      <div className="page-shell grid gap-10 md:grid-cols-2 md:items-center md:gap-16">
        <div>
          <SectionHeading id="about-title" title="คั่วเอง ชงเอง ใส่ใจทุกแก้ว" />
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
            {shop.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <ul className="grid gap-7">
          {shop.highlights.map((item) => {
            const Icon = HIGHLIGHT_ICONS[item.icon];
            return (
              <li key={item.title} className="flex gap-4">
                <Icon className="mt-1 size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div>
                  <h3 className="font-heading text-xl font-semibold leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
