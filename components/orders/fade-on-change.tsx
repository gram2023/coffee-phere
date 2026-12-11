"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type FadeOnChangeProps = {
  /** ค่าที่ติดตาม (เช่นสถานะออร์เดอร์) เปลี่ยนเมื่อไรจะจางเข้าใหม่ */
  value: string;
  className?: string;
  children: ReactNode;
};

/**
 * ข้อความที่ค่อย ๆ จางเข้าเมื่อค่าเปลี่ยน ให้ลูกค้ารู้ว่ามีอะไรใหม่ (สเปกข้อ 8.3)
 * โหลดหน้าครั้งแรกแสดงทันที ไม่จาง
 */
export function FadeOnChange({ value, className, children }: FadeOnChangeProps) {
  // จำค่าก่อนหน้าแบบปรับ state ระหว่าง render (วิธีที่เอกสาร React แนะนำ แทนการเขียน ref ระหว่าง render)
  const [previous, setPrevious] = useState(value);
  const [changes, setChanges] = useState(0);
  if (value !== previous) {
    setPrevious(value);
    setChanges(changes + 1);
  }

  return (
    <p
      key={value}
      className={cn(className, changes > 0 && "motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500")}
    >
      {children}
    </p>
  );
}
