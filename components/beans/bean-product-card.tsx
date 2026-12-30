import { Ban, CircleAlert } from "lucide-react";

import { BeanOrderSheet } from "@/components/beans/bean-order-sheet";
import { ProductCard } from "@/components/catalog/product-card";
import { BEAN_TYPE_LABELS, beanStockStatus, formatBaht, ROAST_LABELS } from "@/lib/catalog";
import { publicImageUrl } from "@/lib/storage";
import type { CoffeeBeanRow } from "@/lib/supabase/database.types";

/** การ์ดเมล็ดกาแฟพร้อมปุ่มใส่ตะกร้า ใช้ทั้งหน้าเมล็ดกาแฟและหน้าแรก */
export function BeanProductCard({ bean }: { bean: CoffeeBeanRow }) {
  const status = beanStockStatus(bean);
  const imageUrl = publicImageUrl("beans", bean.image_path);

  return (
    <ProductCard
      imageUrl={imageUrl}
      kind="bean"
      name={bean.name}
      tag={ROAST_LABELS[bean.roast_level]}
      price={formatBaht(bean.price)}
      dimmed={status === "out"}
      action={
        status === "out" ? (
          <p className="flex h-11 items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Ban className="size-4" aria-hidden="true" />
            หมด
          </p>
        ) : (
          <BeanOrderSheet
            bean={{
              id: bean.id,
              name: bean.name,
              price: bean.price,
              stock: bean.stock,
              packSizeG: bean.pack_size_g,
              imageUrl,
            }}
          />
        )
      }
    >
      <p className="leading-relaxed">
        {BEAN_TYPE_LABELS[bean.bean_type]} แหล่งปลูก {bean.origin} ถุงละ{" "}
        {bean.pack_size_g.toLocaleString("th-TH")} กรัม
      </p>
      {bean.tasting_notes ? <p className="leading-relaxed">กลิ่นรส {bean.tasting_notes}</p> : null}
      {status === "low" ? (
        <p className="inline-flex items-center gap-1 font-medium text-foreground">
          <CircleAlert className="size-4 text-muted-foreground" aria-hidden="true" />
          เหลือ {bean.stock} ถุง
        </p>
      ) : null}
    </ProductCard>
  );
}
