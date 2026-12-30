import Image from "next/image";
import Link from "next/link";
import { Coffee } from "lucide-react";

import { cn } from "@/lib/utils";

type BrandLogoProps = {
  /** ชื่อร้านจากฐานข้อมูล (shop_info.name) */
  name: string;
  /** โลโก้ที่แอดมินอัปโหลด null = วงกลมไอคอนแก้วกาแฟ */
  logoUrl?: string | null;
  className?: string;
};

export function BrandLogo({ name, logoUrl, className }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        // min-w-0: ที่ไม่พอ (มือถือ + โลโก้กว้าง) ชื่อร้านตัดเป็น … แทนการดันปุ่มตะกร้า/เมนูหลุดจอ
        "inline-flex min-h-11 min-w-0 items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      {logoUrl ? (
        // alt ว่าง: ชื่อร้านเป็นตัวหนังสืออยู่ข้าง ๆ แล้ว · ไม่ครอป (object-contain) โลโก้แนวนอนกว้างได้ถึง 160px
        <Image
          src={logoUrl}
          alt=""
          width={160}
          height={40}
          className="h-9 w-auto max-w-24 shrink-0 object-contain sm:h-10 sm:max-w-40"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full",
            "bg-rose text-teak", // วงกลมสีอ่อน เห็นชัดบนพื้นส้มทั้งแถบเมนูและ footer
          )}
        >
          <Coffee className="size-5" />
        </span>
      )}
      <span className="truncate font-heading text-base font-extrabold leading-none sm:text-lg">{name}</span>
    </Link>
  );
}
