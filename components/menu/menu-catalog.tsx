import { Ban } from "lucide-react";

import { CatalogHeader, CatalogMessage } from "@/components/catalog/catalog-states";
import { CategoryNav } from "@/components/catalog/category-nav";
import { PriceLine } from "@/components/catalog/price-line";
import { ProductThumb } from "@/components/catalog/product-thumb";
import { MenuOrderSheet } from "@/components/menu/menu-order-sheet";
import { groupMenuByCategory, menuPriceOptions, priceRangeLabel } from "@/lib/catalog";
import { getMenuItems } from "@/lib/data/catalog";
import { publicImageUrl } from "@/lib/storage";
import type { MenuItemRow } from "@/lib/supabase/database.types";

const HEADER = {
  title: "เมนูเครื่องดื่ม",
  description: "ราคาเป็นบาท กด “สั่ง” เพื่อเลือกร้อน เย็น หรือปั่น ระดับความหวาน และจำนวน",
};

export async function MenuCatalog() {
  let items: MenuItemRow[];
  try {
    items = await getMenuItems();
  } catch (error) {
    console.error(error);
    return (
      <>
        <CatalogHeader {...HEADER} />
        <CatalogMessage tone="error" title="โหลดเมนูไม่สำเร็จ">
          ตรวจการเชื่อมต่ออินเทอร์เน็ต แล้วรีเฟรชหน้านี้อีกครั้ง
        </CatalogMessage>
      </>
    );
  }

  const groups = groupMenuByCategory(items);

  return (
    <>
      <CatalogHeader {...HEADER} />
      {groups.length === 0 ? (
        <CatalogMessage title="ยังไม่มีเมนู">
          แอดมินเพิ่มเมนูได้ที่หน้าหลังร้าน แล้วเมนูจะขึ้นที่นี่
        </CatalogMessage>
      ) : (
        <>
          <CategoryNav
            categories={groups.map((group, index) => ({ id: `cat-${index}`, label: group.category }))}
          />
          <div className="page-shell space-y-12 pt-8 pb-16 md:pt-10">
            {groups.map((group, index) => (
              <section
                key={group.category}
                id={`cat-${index}`}
                aria-labelledby={`cat-${index}-title`}
                // เว้นที่ให้แถบเมนูบน + แถบหมวด ไม่ให้หัวข้อถูกบังตอนกดหมวด
                className="scroll-mt-36"
              >
                <h2 id={`cat-${index}-title`} className="font-heading text-2xl font-semibold">
                  {group.category}
                </h2>
                <ul className="mt-3 grid md:grid-cols-2 md:gap-x-12">
                  {group.items.map((item) => (
                    <MenuRow key={item.id} item={item} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function MenuRow({ item }: { item: MenuItemRow }) {
  const options = menuPriceOptions(item);
  const soldOut = !item.is_available;
  const imageUrl = publicImageUrl("menu", item.image_path);

  return (
    <li className="flex gap-4 border-t border-border py-5">
      <ProductThumb src={imageUrl} kind="drink" />
      <div className="min-w-0 flex-1">
        <PriceLine name={item.name} price={priceRangeLabel(options)} />
        {item.description ? (
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <ul aria-label="แบบที่มีขาย" className="flex flex-wrap gap-1.5">
            {options.map((option) => (
              <li
                key={option.temperature}
                className="rounded-full border border-input px-2.5 py-0.5 text-xs text-muted-foreground tabular-nums"
              >
                {option.label} {option.price}
              </li>
            ))}
          </ul>
          {soldOut ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <Ban className="size-4" aria-hidden="true" />
              หมดชั่วคราว
            </p>
          ) : (
            <MenuOrderSheet
              item={{
                id: item.id,
                name: item.name,
                description: item.description,
                sweetnessEnabled: item.sweetness_enabled,
                options,
                imageUrl,
              }}
            />
          )}
        </div>
      </div>
    </li>
  );
}
