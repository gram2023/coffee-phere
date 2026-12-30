import Image from "next/image";
import { Bean, Coffee } from "lucide-react";

import { cn } from "@/lib/utils";

type ProductThumbProps = {
  src: string | null;
  kind: "drink" | "bean";
  /** ต่อท้ายคลาสเดิม เช่นรูปเต็มความกว้างการ์ด (ค่าตั้งต้นคือกรอบเล็ก 64px ในหลังร้านและตะกร้า) */
  className?: string;
  sizes?: string;
};

/**
 * รูปสินค้า ถ้ายังไม่มีรูปจะแสดงไอคอนแทน
 * alt ว่างเพราะชื่อสินค้าอยู่ข้าง ๆ แล้ว (โปรแกรมอ่านหน้าจอจะได้ไม่อ่านซ้ำ)
 * sizes ตั้งต้น 128px: กรอบจัตุรัส 64px ครอปรูปแนวนอน ต้องใช้รูปกว้างกว่ากรอบ ไม่งั้นเบลอ
 */
export function ProductThumb({ src, kind, className, sizes = "128px" }: ProductThumbProps) {
  const Icon = kind === "bean" ? Bean : Coffee;
  return (
    <div className={cn("relative size-16 shrink-0 overflow-hidden rounded-md bg-secondary", className)}>
      {src ? (
        <Image src={src} alt="" fill sizes={sizes} className="object-cover" />
      ) : (
        <span aria-hidden="true" className="grid size-full place-items-center text-muted-foreground">
          <Icon className="size-[44%]" strokeWidth={1.5} />
        </span>
      )}
    </div>
  );
}
