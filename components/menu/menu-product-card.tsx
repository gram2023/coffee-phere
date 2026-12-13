import { Ban } from "lucide-react";

import { ProductCard } from "@/components/catalog/product-card";
import { MenuOrderSheet } from "@/components/menu/menu-order-sheet";
import { menuPriceOptions, priceRangeLabel } from "@/lib/catalog";
import { publicImageUrl } from "@/lib/storage";
import type { MenuItemRow } from "@/lib/supabase/database.types";

/** การ์ดเมนูพร้อมปุ่มใส่ตะกร้า ใช้ทั้งหน้าเมนูและ "เมนูแนะนำ" บนหน้าแรก */
export function MenuProductCard({ item }: { item: MenuItemRow }) {
  const options = menuPriceOptions(item);
  const soldOut = !item.is_available;
  const imageUrl = publicImageUrl("menu", item.image_path);

  return (
    <ProductCard
      imageUrl={imageUrl}
      kind="drink"
      name={item.name}
      price={priceRangeLabel(options)}
      dimmed={soldOut}
      action={
        soldOut ? (
          <p className="flex h-11 items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground">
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
        )
      }
    >
      {item.description ? <p className="line-clamp-2 leading-relaxed">{item.description}</p> : null}
      <p className="tabular-nums">{options.map((option) => `${option.label} ${option.price}`).join(" / ")}</p>
    </ProductCard>
  );
}
