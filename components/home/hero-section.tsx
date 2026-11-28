import Link from "next/link";

import { HeroScene } from "@/components/illustrations/hero-scene";
import { PhraseText } from "@/components/phrase-text";
import { Button } from "@/components/ui/button";
import { shopInfo } from "@/lib/shop-data";

export function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className="bg-rose text-rose-foreground">
      <div className="page-shell grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
        <div>
          <h1
            id="hero-title"
            className="font-heading text-4xl font-semibold leading-snug sm:text-5xl lg:text-6xl"
          >
            <PhraseText text={shopInfo.taglinePhrases} />
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
            ชงสดทุกแก้วจากเมล็ดที่เราคั่วเองในร้าน มานั่งชิล นั่งทำงาน
            หรือสั่งกลับบ้านก็ได้ สมัครสมาชิกเพื่อสั่งเมนูและเมล็ดกาแฟออนไลน์
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link href="/menu">ดูเมนูกาแฟ</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-teak/30 bg-transparent px-6 text-base hover:bg-teak/5 hover:text-rose-foreground"
            >
              <Link href="/beans">เลือกซื้อเมล็ดกาแฟ</Link>
            </Button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg ring-1 ring-teak/15">
          <HeroScene className="aspect-4/3 w-full" />
        </div>
      </div>
    </section>
  );
}
