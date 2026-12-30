"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { FormMessage } from "@/components/auth/form-message";
import { useCart } from "@/components/cart/use-cart";
import { QuantityStepper } from "@/components/catalog/quantity-stepper";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatBaht, MAX_QUANTITY } from "@/lib/catalog";

export type BeanOrderItem = {
  id: string;
  name: string;
  price: number;
  stock: number;
  packSizeG: number;
  imageUrl: string | null;
};

/** ปุ่ม "สั่ง" + แผงเลือกจำนวนถุง (ไม่เกินของที่เหลือ) แล้วใส่ตะกร้า */
export function BeanOrderSheet({ bean }: { bean: BeanOrderItem }) {
  const { add } = useCart();
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState<{ quantity: number; capped: boolean } | null>(null);
  const max = Math.max(1, Math.min(bean.stock, MAX_QUANTITY));

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setAdded(null);
      setQuantity(1);
    }
  }

  function addToCart() {
    const capped = add({
      type: "bean",
      id: bean.id,
      name: bean.name,
      unitPrice: bean.price,
      quantity,
      temperature: null,
      sweetness: null,
      imageUrl: bean.imageUrl,
      maxQuantity: max,
    });
    setAdded({ quantity, capped });
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button className="h-11 w-full text-base" aria-label={`ใส่ตะกร้า ${bean.name}`}>
          ใส่ตะกร้า
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto bg-background">
        <div className="mx-auto w-full max-w-lg">
          <SheetHeader className="pr-12">
            <SheetTitle className="font-heading text-2xl font-extrabold">{bean.name}</SheetTitle>
            <SheetDescription>
              ถุงละ {bean.packSizeG.toLocaleString("th-TH")} กรัม ราคา {formatBaht(bean.price)}
            </SheetDescription>
          </SheetHeader>

          {added ? (
            <div className="space-y-4 px-4 pb-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
              <FormMessage tone="success">
                ใส่ “{bean.name}” {added.quantity} ถุงลงตะกร้าแล้ว
                {added.capped ? ` (ในตะกร้ามีครบจำนวนที่เหลือในร้านแล้ว ${max} ถุง)` : ""}
              </FormMessage>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button asChild className="h-13 text-[17px]">
                  <Link href="/cart">ดูตะกร้า</Link>
                </Button>
                <SheetClose asChild>
                  <Button variant="outline" className="h-13 text-[17px]">
                    เลือกเมล็ดต่อ
                  </Button>
                </SheetClose>
              </div>
            </div>
          ) : (
            <>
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
                  <span className="font-heading text-2xl font-extrabold tabular-nums">
                    {formatBaht(bean.price * quantity)}
                  </span>
                </p>
                <Button className="h-13 w-full gap-2 text-[17px]" onClick={addToCart}>
                  <ShoppingBag className="size-5" aria-hidden="true" />
                  ใส่ตะกร้า
                </Button>
              </SheetFooter>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
