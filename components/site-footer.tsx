import Link from "next/link";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { phoneHref, shopInfo, shopTagline } from "@/lib/shop-data";
import { mainNav } from "@/lib/site-nav";

export function SiteFooter() {
  return (
    <footer className="bg-espresso text-espresso-foreground">
      <div className="page-shell grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr] md:py-16">
        <div>
          <BrandLogo tone="inverse" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-espresso-foreground/80">
            {shopTagline} คั่วเมล็ดเองในร้าน ชงสดทุกแก้ว
          </p>
        </div>

        <div>
          <h2 className="font-heading text-base font-semibold text-crema">
            ติดต่อเรา
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-crema" aria-hidden="true" />
              <span className="leading-relaxed">{shopInfo.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-crema" aria-hidden="true" />
              <a
                href={phoneHref(shopInfo.phone)}
                className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-crema/50"
              >
                {shopInfo.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <MessageCircle className="mt-0.5 size-4 shrink-0 text-crema" aria-hidden="true" />
              <span>LINE: {shopInfo.lineId}</span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-heading text-base font-semibold text-crema">
            เวลาเปิดร้าน
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            {shopInfo.openHours.map((row) => (
              <div key={row.days} className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-crema" aria-hidden="true" />
                <div>
                  <dt className="text-espresso-foreground/80">{row.days}</dt>
                  <dd className="font-medium">{row.time}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="border-t border-espresso-foreground/15">
        <div className="page-shell flex flex-col gap-3 py-5 text-sm text-espresso-foreground/80 sm:flex-row sm:items-center sm:justify-between">
          <p>© {shopInfo.name} สงวนลิขสิทธิ์</p>
          <nav aria-label="ลิงก์ท้ายเว็บ">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rounded-sm underline-offset-4 outline-none hover:text-espresso-foreground hover:underline focus-visible:ring-3 focus-visible:ring-crema/50"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
