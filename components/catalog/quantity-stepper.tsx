"use client";

import { useId } from "react";
import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  max: number;
  /** หน่วย เช่น "แก้ว" หรือ "ถุง" */
  unit: string;
};

/** ปุ่ม − จำนวน + (อย่างน้อย 1 สูงสุดตาม max) */
export function QuantityStepper({ value, onChange, max, unit }: QuantityStepperProps) {
  const labelId = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <span id={labelId} className="text-sm font-semibold">
        จำนวน
      </span>
      <div role="group" aria-labelledby={labelId} className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          className="size-11 p-0"
          onClick={() => onChange(Math.max(1, value - 1))}
          disabled={value <= 1}
          aria-label="ลดจำนวน"
        >
          <Minus className="size-5" aria-hidden="true" />
        </Button>
        <output aria-live="polite" className="min-w-16 text-center text-lg font-semibold tabular-nums">
          {value} {unit}
        </output>
        <Button
          type="button"
          variant="outline"
          className="size-11 p-0"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label="เพิ่มจำนวน"
        >
          <Plus className="size-5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
