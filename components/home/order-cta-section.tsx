import Image from "next/image";
import Link from "next/link";

import { HIGHLIGHT_ICONS } from "@/components/home/why-us-section";
import { PhraseText } from "@/components/phrase-text";
import { Button } from "@/components/ui/button";
import type { ShopHighlight } from "@/lib/shop-data";
import { cn } from "@/lib/utils";

type OrderCtaSectionProps = {
  imageUrl: string | null;
  highlights: ShopHighlight[];
};

/** แถบชวนสั่ง: รูปแรกของแกลเลอรีเต็มความกว้าง (ไม่มีรูป = พื้นเข้มล้วน) ปิดด้วยแถบเขียวมะกอกบอกจุดเด่น */
export function OrderCtaSection({ imageUrl, highlights }: OrderCtaSectionProps) {
  return (
    <section aria-labelledby="order-cta-title">
      <div className="dark-surface relative isolate overflow-hidden">
        {imageUrl ? (
          <>
            <Image src={imageUrl} alt="" fill sizes="100vw" className="-z-10 object-cover" />
            {/* ใต้ตัวหนังสือทึบ ≥ 85% อ่านได้แม้รูปจะขาวล้วน (ตรวจใน check-theme ข้อ 19) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-linear-to-b from-teak via-teak/85 via-70% to-teak/20 lg:bg-linear-to-r lg:via-50%"
            />
          </>
        ) : null}
        <div className={cn("page-shell py-16", imageUrl ? "flex min-h-[34rem] flex-col lg:justify-center" : "text-center")}>
          <div className={cn(imageUrl && "lg:max-w-md")}>
            <h2
              id="order-cta-title"
              className="font-heading text-[clamp(2.5rem,10vw,4.5rem)] font-extrabold leading-[1.2]"
            >
              <PhraseText text={["เริ่มวันดี\u00a0ๆ ด้วยกาแฟ", "แก้วโปรด"]} />
            </h2>
            {/* ข้อความตรงกับที่ระบบทำได้จริง: สั่งและจ่ายผ่านเว็บ ร้านแจ้งเมื่อพร้อมรับ */}
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              สั่งและจ่ายผ่านเว็บ แล้วรอรับแจ้งเตือนเมื่อออร์เดอร์พร้อม
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/menu">สั่งเลย</Link>
            </Button>
          </div>
        </div>
      </div>
      {highlights.length > 0 ? (
        <div className="bg-shutter text-shutter-foreground">
          <ul className="page-shell flex flex-wrap justify-center gap-x-12 gap-y-2 py-4 text-sm font-medium">
            {highlights.map((item) => {
              const Icon = HIGHLIGHT_ICONS[item.icon];
              return (
                <li key={item.title} className="flex items-center gap-2">
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  {item.title}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
