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
import { phoneHref, type ShopInfo } from "@/lib/shop-data";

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
        className="grid size-10 shrink-0 place-items-center rounded-full bg-background text-shutter"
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

export function VisitSection({ shop }: { shop: ShopInfo }) {
  return (
    <section aria-labelledby="visit-title" className="bg-linear-to-b from-background to-rose py-12 md:py-16">
      <div className="page-shell grid gap-10 md:grid-cols-2 md:items-center md:gap-16">
        <div>
          <SectionHeading
            id="visit-title"
            title={["แวะมานั่ง", "ที่ร้าน", "ได้ทุกวัน"]}
          />

          <dl className="mt-8 space-y-5">
            {shop.address ? (
              <InfoRow icon={MapPin} label="ที่อยู่">
                {shop.address}
              </InfoRow>
            ) : null}
            {shop.openHours.length > 0 ? (
              <InfoRow icon={Clock} label="เวลาเปิดร้าน">
                <ul>
                  {shop.openHours.map((row) => (
                    <li key={row.days}>
                      {row.days} <span className="font-medium">{row.time}</span>
                    </li>
                  ))}
                </ul>
              </InfoRow>
            ) : null}
            {shop.phone ? (
              <InfoRow icon={Phone} label="โทรศัพท์">
                {shop.phone}
              </InfoRow>
            ) : null}
            {shop.lineId ? (
              <InfoRow icon={MessageCircle} label="LINE">
                {shop.lineId}
              </InfoRow>
            ) : null}
          </dl>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {shop.mapUrl ? (
              <Button asChild size="lg" className="h-13 px-6 text-[17px]">
                <a href={shop.mapUrl} target="_blank" rel="noopener noreferrer">
                  เปิดใน Google Maps
                  <ExternalLink data-icon="inline-end" aria-hidden="true" />
                  <span className="sr-only">(เปิดในแท็บใหม่)</span>
                </a>
              </Button>
            ) : null}
            {shop.phone ? (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-13 px-6 text-[17px]"
              >
                <a href={phoneHref(shop.phone)}>
                  <Phone data-icon="inline-start" aria-hidden="true" />
                  โทรหาร้าน
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border bg-card">
          <MapSketch className="aspect-4/3 w-full" />
        </div>
      </div>
    </section>
  );
}
