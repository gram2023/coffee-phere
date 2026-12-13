import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

/** แถบชวนสั่งสีเข้มตามรูปตัวอย่าง รูปใช้รูปแรกของแกลเลอรี (ไม่มีรูป = ข้อความอย่างเดียว) */
export function OrderCtaSection({ imageUrl }: { imageUrl: string | null }) {
  return (
    <section aria-labelledby="order-cta-title" className="dark-surface relative overflow-hidden">
      {/* เมล็ดกาแฟตกแต่ง (ไม่ขยับ) */}
      <span aria-hidden="true" className="coffee-bean top-8 left-[4%] [--bean-rotate:-30deg]" />
      <div className="page-shell grid items-center gap-10 py-16 md:grid-cols-[1.2fr_0.8fr] md:py-20">
        <div>
          <h2 id="order-cta-title" className="font-heading text-3xl font-semibold leading-snug md:text-4xl">
            เริ่มวันดี ๆ ด้วยกาแฟแก้วโปรด
          </h2>
          {/* ข้อความตรงกับที่ระบบทำได้จริง: สั่งและจ่ายผ่านเว็บ ร้านแจ้งเมื่อพร้อมรับ */}
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            สั่งและจ่ายผ่านเว็บ แล้วรอรับแจ้งเตือนเมื่อออร์เดอร์พร้อม
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/menu">สั่งเลย</Link>
          </Button>
        </div>
        {imageUrl ? (
          <div className="relative aspect-4/3 overflow-hidden rounded-2xl">
            {/* กรอบ 4:3 ครอปรูปแนวนอนที่กว้างกว่า ต้องใช้รูปกว้างกว่ากรอบ ~1.35 เท่า ไม่งั้นเบลอ */}
            <Image src={imageUrl} alt="" fill sizes="(min-width: 768px) 54vw, 100vw" className="object-cover" />
          </div>
        ) : null}
      </div>
    </section>
  );
}
