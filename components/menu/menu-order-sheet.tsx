"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { FormMessage } from "@/components/auth/form-message";
import { useCart } from "@/components/cart/use-cart";
import { OptionGroup } from "@/components/catalog/option-group";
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
import { describeOptions } from "@/lib/cart";
import {
  DEFAULT_SWEETNESS,
  formatBaht,
  MAX_QUANTITY,
  SWEETNESS_LEVELS,
  type PriceOption,
  type Sweetness,
  type Temperature,
} from "@/lib/catalog";

export type MenuOrderItem = {
  id: string;
  name: string;
  description: string | null;
  sweetnessEnabled: boolean;
  /** แบบที่มีขาย (มีอย่างน้อย 1 แบบ) */
  options: PriceOption[];
  imageUrl: string | null;
};

/** ปุ่ม "สั่ง" + แผงเลือกแบบ ความหวาน และจำนวน แล้วใส่ตะกร้า */
export function MenuOrderSheet({ item }: { item: MenuOrderItem }) {
  const groupName = useId();
  const { add } = useCart();
  const [open, setOpen] = useState(false);
  const [temperature, setTemperature] = useState<Temperature>(item.options[0].temperature);
  const [sweetness, setSweetness] = useState<Sweetness>(DEFAULT_SWEETNESS);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState<{ summary: string; capped: boolean } | null>(null);

  const selected =
    item.options.find((option) => option.temperature === temperature) ?? item.options[0];
  const chosenSweetness = item.sweetnessEnabled ? sweetness : null;
  const total = selected.price * quantity;

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      // ปิดแผงแล้วเริ่มใหม่ครั้งหน้า
      setAdded(null);
      setQuantity(1);
    }
  }

  function addToCart() {
    const capped = add({
      type: "menu",
      id: item.id,
      name: item.name,
      unitPrice: selected.price,
      quantity,
      temperature: selected.temperature,
      sweetness: chosenSweetness,
      imageUrl: item.imageUrl,
      maxQuantity: MAX_QUANTITY,
    });
    const options = describeOptions({ temperature: selected.temperature, sweetness: chosenSweetness });
    setAdded({ summary: `${item.name} ${options} ${quantity} แก้ว`, capped });
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button className="h-11 w-full text-base" aria-label={`ใส่ตะกร้า ${item.name}`}>
          ใส่ตะกร้า
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto bg-background">
        <div className="mx-auto w-full max-w-lg">
          <SheetHeader className="pr-12">
            <SheetTitle className="font-heading text-2xl font-extrabold">{item.name}</SheetTitle>
            <SheetDescription>{item.description ?? "เลือกแบบและความหวานที่ชอบ"}</SheetDescription>
          </SheetHeader>

          {added ? (
            <div className="space-y-4 px-4 pb-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
              <FormMessage tone="success">
                ใส่ “{added.summary}” ลงตะกร้าแล้ว
                {added.capped ? ` (สั่งได้สูงสุด ${MAX_QUANTITY} แก้วต่อรายการ)` : ""}
              </FormMessage>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button asChild className="h-13 text-[17px]">
                  <Link href="/cart">ดูตะกร้า</Link>
                </Button>
                <SheetClose asChild>
                  <Button variant="outline" className="h-13 text-[17px]">
                    เลือกเมนูต่อ
                  </Button>
                </SheetClose>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-6 px-4 pb-2">
                <OptionGroup
                  legend="แบบ"
                  name={`${groupName}-temperature`}
                  value={temperature}
                  onChange={setTemperature}
                  options={item.options.map((option) => ({
                    value: option.temperature,
                    label: option.label,
                    hint: formatBaht(option.price),
                  }))}
                />

                {item.sweetnessEnabled ? (
                  <OptionGroup
                    legend="ความหวาน (100% = หวานปกติ)"
                    name={`${groupName}-sweetness`}
                    value={sweetness}
                    onChange={setSweetness}
                    className="grid-cols-5"
                    options={SWEETNESS_LEVELS.map((level) => ({ value: level, label: `${level}%` }))}
                  />
                ) : null}

                <QuantityStepper value={quantity} onChange={setQuantity} max={MAX_QUANTITY} unit="แก้ว" />
              </div>

              <SheetFooter className="mt-2 border-t">
                <p className="flex items-baseline justify-between">
                  <span className="text-muted-foreground">รวม</span>
                  <span className="font-heading text-2xl font-extrabold tabular-nums">
                    {formatBaht(total)}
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
