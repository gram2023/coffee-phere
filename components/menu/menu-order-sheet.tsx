"use client";

import { useId, useState } from "react";
import { ShoppingBag } from "lucide-react";

import { OptionGroup } from "@/components/catalog/option-group";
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
  name: string;
  description: string | null;
  sweetnessEnabled: boolean;
  /** แบบที่มีขาย (มีอย่างน้อย 1 แบบ) */
  options: PriceOption[];
};

/**
 * ปุ่ม "สั่ง" + แผงเลือกแบบ ความหวาน และจำนวน (เลื่อนขึ้นจากด้านล่าง)
 * การใส่ตะกร้าจะเปิดใช้ใน Phase 4
 */
export function MenuOrderSheet({ item }: { item: MenuOrderItem }) {
  const groupName = useId();
  const [temperature, setTemperature] = useState<Temperature>(item.options[0].temperature);
  const [sweetness, setSweetness] = useState<Sweetness>(DEFAULT_SWEETNESS);
  const [quantity, setQuantity] = useState(1);

  const selected =
    item.options.find((option) => option.temperature === temperature) ?? item.options[0];
  const total = selected.price * quantity;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="h-10 px-5 text-sm">สั่ง</Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto bg-background">
        <div className="mx-auto w-full max-w-lg">
          <SheetHeader className="pr-12">
            <SheetTitle className="font-heading text-xl font-semibold">{item.name}</SheetTitle>
            <SheetDescription>
              {item.description ?? "เลือกแบบและความหวานที่ชอบ"}
            </SheetDescription>
          </SheetHeader>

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
              <span className="font-heading text-2xl font-semibold tabular-nums">
                {formatBaht(total)}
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
