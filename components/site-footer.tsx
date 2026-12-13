import Link from "next/link";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { getShopInfo } from "@/lib/data/shop";
import { phoneHref } from "@/lib/shop-data";
import { mainNav } from "@/lib/site-nav";

/** ซ่อนเมื่อหน้านั้นมีส่วน "แวะมานั่งที่ร้าน" (#visit-title) ใช้ CSS :has() ไม่ต้องรู้ URL */
const HIDE_ON_HOME = "[body:has(#visit-title)_&]:hidden";

export async function SiteFooter() {
  const shop = await getShopInfo();

  return (
    <footer className="dark-surface border-t border-border bg-teak text-teak-foreground">
      <div className="page-shell grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr] md:py-16">
        <div>
          <BrandLogo name={shop.name} logoUrl={shop.logoUrl} />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-teak-foreground/80">
            {shop.tagline}
          </p>
        </div>

        {/* หน้าแรกมีส่วน "แวะมานั่งที่ร้าน" แสดงข้อมูลชุดนี้แล้ว จึงซ่อนใน footer ไม่ให้ซ้ำกันติด ๆ */}
        {shop.address || shop.phone || shop.lineId ? (
          <div className={HIDE_ON_HOME}>
            <h2 className="font-heading text-base font-semibold text-rose">ติดต่อเรา</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {shop.address ? (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-rose" aria-hidden="true" />
                  <span className="leading-relaxed">{shop.address}</span>
                </li>
              ) : null}
              {shop.phone ? (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-rose" aria-hidden="true" />
                  <a
                    href={phoneHref(shop.phone)}
                    className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-rose/50"
                  >
                    {shop.phone}
                  </a>
                </li>
              ) : null}
              {shop.lineId ? (
                <li className="flex gap-3">
                  <MessageCircle className="mt-0.5 size-4 shrink-0 text-rose" aria-hidden="true" />
                  <span>LINE: {shop.lineId}</span>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}

        {shop.openHours.length > 0 ? (
          <div className={HIDE_ON_HOME}>
            <h2 className="font-heading text-base font-semibold text-rose">เวลาเปิดร้าน</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {shop.openHours.map((row) => (
                <div key={row.days} className="flex gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-rose" aria-hidden="true" />
                  <div>
                    <dt className="text-teak-foreground/80">{row.days}</dt>
                    <dd className="font-medium">{row.time}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>

      <div className="border-t border-teak-foreground/15">
        <div className="page-shell flex flex-col gap-3 py-5 text-sm text-teak-foreground/80 sm:flex-row sm:items-center sm:justify-between">
          <p>© {shop.name} สงวนลิขสิทธิ์</p>
          <nav aria-label="ลิงก์ท้ายเว็บ">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {[...mainNav, { href: "/privacy", label: "นโยบายความเป็นส่วนตัว" }].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rounded-sm underline-offset-4 outline-none hover:text-teak-foreground hover:underline focus-visible:ring-3 focus-visible:ring-rose/50"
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
