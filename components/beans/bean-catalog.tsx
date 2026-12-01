import { Ban, CircleAlert } from "lucide-react";

import { BeanOrderSheet } from "@/components/beans/bean-order-sheet";
import { RoastScale } from "@/components/beans/roast-scale";
import { CatalogHeader, CatalogMessage } from "@/components/catalog/catalog-states";
import { PriceLine } from "@/components/catalog/price-line";
import { ProductThumb } from "@/components/catalog/product-thumb";
import { BEAN_TYPE_LABELS, beanStockStatus, formatBaht } from "@/lib/catalog";
import { getCoffeeBeans } from "@/lib/data/catalog";
import { publicImageUrl } from "@/lib/storage";
import type { CoffeeBeanRow } from "@/lib/supabase/database.types";

const HEADER = {
  title: "เมล็ดกาแฟคั่ว",
  description: "คั่วในร้านทุกสัปดาห์ ราคาต่อถุง เลือกระดับการคั่วให้เข้ากับวิธีชงของคุณ",
};

export async function BeanCatalog() {
  let beans: CoffeeBeanRow[];
  try {
    beans = await getCoffeeBeans();
  } catch (error) {
    console.error(error);
    return (
      <>
        <CatalogHeader {...HEADER} />
        <CatalogMessage tone="error" title="โหลดรายการเมล็ดกาแฟไม่สำเร็จ">
          ตรวจการเชื่อมต่ออินเทอร์เน็ต แล้วรีเฟรชหน้านี้อีกครั้ง
        </CatalogMessage>
      </>
    );
  }

  return (
    <>
      <CatalogHeader {...HEADER} />
      {beans.length === 0 ? (
        <CatalogMessage title="ยังไม่มีเมล็ดกาแฟ">
          แอดมินเพิ่มเมล็ดกาแฟได้ที่หน้าหลังร้าน แล้วรายการจะขึ้นที่นี่
        </CatalogMessage>
      ) : (
        <div className="page-shell pt-2 pb-16">
          <ul className="grid md:grid-cols-2 md:gap-x-12">
            {beans.map((bean) => (
              <BeanRow key={bean.id} bean={bean} />
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function BeanRow({ bean }: { bean: CoffeeBeanRow }) {
  const status = beanStockStatus(bean);
  const imageUrl = publicImageUrl("beans", bean.image_path);

  return (
    <li className="flex gap-4 border-t border-border py-5">
      <ProductThumb src={imageUrl} kind="bean" />
      <div className="min-w-0 flex-1">
        <PriceLine name={bean.name} price={formatBaht(bean.price)} />
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {BEAN_TYPE_LABELS[bean.bean_type]} แหล่งปลูก {bean.origin} ถุงละ{" "}
          {bean.pack_size_g.toLocaleString("th-TH")} กรัม
        </p>
        {bean.tasting_notes ? (
          <p className="mt-1 text-sm leading-relaxed">กลิ่นรส {bean.tasting_notes}</p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <RoastScale level={bean.roast_level} />
            {status === "low" ? (
              <span className="inline-flex items-center gap-1 font-medium">
                <CircleAlert className="size-4 text-muted-foreground" aria-hidden="true" />
                เหลือ {bean.stock} ถุง
              </span>
            ) : null}
          </div>
          {status === "out" ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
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
          )}
        </div>
      </div>
    </li>
  );
}
