import type { ReactNode } from "react";

import { ProductThumb } from "@/components/catalog/product-thumb";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  imageUrl: string | null;
  kind: "drink" | "bean";
  name: string;
  /** ป้ายครามหลังชื่อ ใช้กับข้อมูลจริงเท่านั้น (เช่นระดับการคั่ว) */
  tag?: string;
  /** รายละเอียดใต้ชื่อ */
  children?: ReactNode;
  price: string;
  /** ปุ่มสั่ง หรือข้อความว่าหมด */
  action: ReactNode;
  /** สินค้าหมด: รูปจางลง */
  dimmed?: boolean;
};

/** การ์ดสินค้าในตารางหน้าเมนูและหน้าเมล็ดกาแฟ ราคาและปุ่มอยู่ล่างสุดเสมอ การ์ดในแถวเดียวกันจึงตรงกัน */
export function ProductCard({ imageUrl, kind, name, tag, children, price, action, dimmed }: ProductCardProps) {
  return (
    <li className="flex flex-col rounded-2xl border border-border bg-card p-3">
      <ProductThumb
        src={imageUrl}
        kind={kind}
        className={cn("aspect-4/3 size-auto w-full rounded-xl", dimmed && "opacity-60")}
        // กรอบ 4:3 ครอปรูปแนวนอนที่กว้างกว่า (เช่น 16:9) ต้องใช้รูปกว้างกว่ากรอบ ~1.35 เท่า ไม่งั้นเบลอ
        sizes="(min-width: 1024px) 30vw, (min-width: 768px) 40vw, 62vw"
      />
      <h3 className="mt-3 text-base font-semibold leading-snug">
        {name}
        {tag ? (
          <span className="ml-1.5 inline-block rounded-md bg-indigo px-2 py-0.5 align-middle text-xs font-medium text-indigo-foreground">
            {tag}
          </span>
        ) : null}
      </h3>
      {children ? <div className="mt-1 space-y-1 text-sm text-muted-foreground">{children}</div> : null}
      <div className="mt-auto flex flex-col gap-2 pt-3">
        <p className="text-lg font-semibold tabular-nums">{price}</p>
        {action}
      </div>
    </li>
  );
}
