"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

/** ตัวเลขในวงกลม เกิน 99 แสดง 99+ (แบบเดียวกับตะกร้า) */
function countText(count: number): string {
  return count > 99 ? "99+" : String(count);
}

type CountBadgeProps = {
  count: number;
  /** หน่วยที่โปรแกรมอ่านหน้าจออ่านต่อจากตัวเลข เช่น "รายการ" */
  unit: string;
  className?: string;
};

/**
 * ตัวเลขวงกลมแบบตะกร้า เด้งเบา ๆ เมื่อจำนวนเพิ่มระหว่างเปิดหน้า (ไม่เด้งตอนเปิดหน้า ไม่เด้งตอนลดลง)
 * เป็น 0 ไม่แสดง
 */
export function CountBadge({ count, unit, className }: CountBadgeProps) {
  // จำค่าก่อนหน้าแบบปรับ state ระหว่าง render (วิธีที่เอกสาร React แนะนำ)
  const [previous, setPrevious] = useState(count);
  const [bumps, setBumps] = useState(0);
  if (count !== previous) {
    setPrevious(count);
    if (count > previous) setBumps(bumps + 1);
  }

  if (count <= 0) return null;
  return (
    <span
      // key ใหม่ทุกครั้งที่เพิ่ม อนิเมชันจึงเริ่มใหม่
      key={bumps}
      className={cn(
        "inline-grid min-w-6 place-items-center rounded-full bg-shutter px-1.5 font-sans text-xs font-semibold leading-6 text-shutter-foreground tabular-nums",
        bumps > 0 && "cart-bump",
        className,
      )}
    >
      {countText(count)}
      <span className="sr-only"> {unit}</span>
    </span>
  );
}
