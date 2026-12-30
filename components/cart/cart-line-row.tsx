"use client";

import { Trash2 } from "lucide-react";

import { ProductThumb } from "@/components/catalog/product-thumb";
import { QuantityStepper } from "@/components/catalog/quantity-stepper";
import { Button } from "@/components/ui/button";
import { describeOptions, type CartLine } from "@/lib/cart";
import { formatBaht } from "@/lib/catalog";

type CartLineRowProps = {
  line: CartLine;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

/** หนึ่งรายการในตะกร้า: รูป ชื่อ ตัวเลือก จำนวน ราคา และปุ่มลบ */
export function CartLineRow({ line, onQuantityChange, onRemove }: CartLineRowProps) {
  const options = describeOptions(line);
  return (
    <li className="flex gap-4 py-5">
      <ProductThumb src={line.imageUrl} kind={line.type === "bean" ? "bean" : "drink"} />
      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-heading text-lg font-extrabold leading-snug">{line.name}</p>
            <p className="text-sm text-muted-foreground">
              {options ? `${options} ` : ""}
              {formatBaht(line.unitPrice)} ต่อ{line.type === "bean" ? "ถุง" : "แก้ว"}
            </p>
          </div>
          <p className="shrink-0 font-semibold tabular-nums">
            {formatBaht(line.unitPrice * line.quantity)}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <QuantityStepper
            value={line.quantity}
            onChange={onQuantityChange}
            max={line.maxQuantity}
            unit={line.type === "bean" ? "ถุง" : "แก้ว"}
          />
          <Button
            type="button"
            variant="ghost"
            className="h-11 gap-1.5 px-3 text-sm text-muted-foreground"
            onClick={onRemove}
            aria-label={`ลบ ${line.name} ${options} ออกจากตะกร้า`}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            ลบ
          </Button>
        </div>
      </div>
    </li>
  );
}
