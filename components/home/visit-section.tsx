import type { ReactNode } from "react";
import {
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";

import { SectionHeading } from "@/components/home/section-heading";
import { MapSketch } from "@/components/illustrations/map-sketch";
import { Button } from "@/components/ui/button";
import { phoneHref, shopInfo } from "@/lib/shop-data";

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-background text-olive"
      >
        <Icon className="size-5" />
      </span>
      <div>
        <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-base leading-relaxed">{children}</dd>
      </div>
    </div>
  );
}

export function VisitSection() {
  return (
    <section aria-labelledby="visit-title" className="bg-secondary/60 py-16 md:py-24">
      <div className="page-shell grid gap-10 md:grid-cols-2 md:items-center md:gap-16">
        <div>
          <SectionHeading
            id="visit-title"
            eyebrow="แผนที่และเวลาเปิดปิด"
            title={["แวะมานั่งที่ร้าน", "ได้ทุกวัน"]}
          />

          <dl className="mt-8 space-y-5">
            <InfoRow icon={MapPin} label="ที่อยู่">
              {shopInfo.address}
            </InfoRow>
            <InfoRow icon={Clock} label="เวลาเปิดร้าน">
              <ul>
                {shopInfo.openHours.map((row) => (
                  <li key={row.days}>
                    {row.days} <span className="font-medium">{row.time}</span>
                  </li>
                ))}
              </ul>
            </InfoRow>
            <InfoRow icon={Phone} label="โทรศัพท์">
              {shopInfo.phone}
            </InfoRow>
            <InfoRow icon={MessageCircle} label="LINE">
              {shopInfo.lineId}
            </InfoRow>
          </dl>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <a href={shopInfo.mapUrl} target="_blank" rel="noopener noreferrer">
                เปิดใน Google Maps
                <ExternalLink data-icon="inline-end" aria-hidden="true" />
                <span className="sr-only">(เปิดในแท็บใหม่)</span>
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 px-6 text-base"
            >
              <a href={phoneHref(shopInfo.phone)}>
                <Phone data-icon="inline-start" aria-hidden="true" />
                โทรหาร้าน
              </a>
            </Button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border bg-card">
          <MapSketch className="aspect-4/3 w-full" />
        </div>
      </div>
    </section>
  );
}
