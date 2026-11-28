"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";

import { QuantityStepper } from "@/components/catalog/quantity-stepper";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatBaht, MAX_QUANTITY } from "@/lib/catalog";

export type BeanOrderItem = {
  name: string;
  price: number;
  stock: number;
  packSizeG: number;
};

/** ปุ่ม "สั่ง" + แผงเลือกจำนวนถุง (ไม่เกินของที่เหลือ) การใส่ตะกร้าจะเปิดใช้ใน Phase 4 */
export function BeanOrderSheet({ bean }: { bean: BeanOrderItem }) {
  const [quantity, setQuantity] = useState(1);
  const max = Math.max(1, Math.min(bean.stock, MAX_QUANTITY));

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="h-10 px-5 text-sm">สั่ง</Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto bg-background">
        <div className="mx-auto w-full max-w-lg">
          <SheetHeader className="pr-12">
            <SheetTitle className="font-heading text-xl font-semibold">{bean.name}</SheetTitle>
            <SheetDescription>
              ถุงละ {bean.packSizeG.toLocaleString("th-TH")} กรัม ราคา {formatBaht(bean.price)}
            </SheetDescription>
          </SheetHeader>

          <div className="px-4 pb-2">
            <QuantityStepper value={quantity} onChange={setQuantity} max={max} unit="ถุง" />
            {bean.stock <= MAX_QUANTITY ? (
              <p className="mt-2 text-right text-sm text-muted-foreground">
                เหลือ {bean.stock} ถุง
              </p>
            ) : null}
          </div>

          <SheetFooter className="mt-2 border-t">
            <p className="flex items-baseline justify-between">
              <span className="text-muted-foreground">รวม</span>
              <span className="font-heading text-2xl font-semibold tabular-nums">
                {formatBaht(bean.price * quantity)}
              </span>
            </p>
            <Button disabled className="h-12 w-full gap-2 text-base">
              <ShoppingBag className="size-5" aria-hidden="true" />
              ใส่ตะกร้า
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              ระบบตะกร้าจะเปิดให้ใช้เร็ว ๆ นี้
            </p>
          </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  );
}
