import { Flame, Mountain, Wifi, type LucideIcon } from "lucide-react";

import { SectionHeading } from "@/components/home/section-heading";
import { shopInfo, type HighlightIcon } from "@/lib/shop-data";

const HIGHLIGHT_ICONS: Record<HighlightIcon, LucideIcon> = {
  flame: Flame,
  mountain: Mountain,
  wifi: Wifi,
};

export function AboutSection() {
  return (
    <section
      aria-labelledby="about-title"
      className="border-y border-border/70 bg-card py-16 md:py-24"
    >
      <div className="page-shell grid gap-10 md:grid-cols-2 md:items-center md:gap-16">
        <div>
          <SectionHeading
            id="about-title"
            eyebrow="แนะนำร้าน"
            title="คั่วเอง ชงเอง ใส่ใจทุกแก้ว"
          />
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
            {shopInfo.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <ul className="divide-y divide-border rounded-xl border bg-background">
          {shopInfo.highlights.map((item) => {
            const Icon = HIGHLIGHT_ICONS[item.icon];
            return (
              <li key={item.title} className="flex gap-4 p-5">
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-olive"
                >
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-semibold leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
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
