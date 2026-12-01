import Image from "next/image";
import { Bean, Coffee } from "lucide-react";

type ProductThumbProps = {
  src: string | null;
  kind: "drink" | "bean";
};

/**
 * รูปสินค้าขนาดเล็กหน้าแถวเมนู ถ้ายังไม่มีรูปจะแสดงไอคอนแทน
 * alt ว่างเพราะชื่อสินค้าอยู่ข้าง ๆ แล้ว (โปรแกรมอ่านหน้าจอจะได้ไม่อ่านซ้ำ)
 */
export function ProductThumb({ src, kind }: ProductThumbProps) {
  const Icon = kind === "bean" ? Bean : Coffee;
  return (
    <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-secondary">
      {src ? (
        <Image src={src} alt="" fill sizes="64px" className="object-cover" />
      ) : (
        <span aria-hidden="true" className="grid size-full place-items-center text-muted-foreground">
          <Icon className="size-7" />
        </span>
      )}
    </div>
  );
}
