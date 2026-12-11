"use client";

import { useEffect, useState } from "react";

import { FULFILLMENT_LABELS } from "@/lib/orders/form";
import type { FulfillmentType } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

/** ค้างไว้กี่ ms ก่อนเริ่มจาง (ตั๋วหล่นและตราปั๊มเสร็จที่ ~1.3 วินาที) */
const HOLD_MS = 3200;
/** ต้องตรงกับ stamp-leaving ใน app/globals.css */
const FADE_OUT_MS = 450;

export type StampOrder = {
  orderNo: string;
  fulfillment: FulfillmentType;
  /** จำนวนชิ้นรวมในออร์เดอร์ */
  pieces: number;
  /** สลิปใหม่ที่เข้ามาพร้อมกันอีกกี่ใบ */
  extra: number;
};

type NewOrderStampProps = {
  order: StampOrder;
  /** ปิด (หมดเวลา หรือแตะที่ว่าง) */
  onDone: () => void;
  /** ปุ่ม "ไปตรวจสลิป": ปิด แล้วสลับไปคอลัมน์รอตรวจสลิป */
  onOpen: () => void;
};

/**
 * ตั๋วออร์เดอร์ใหม่กลางจอ ประทับตรา "สลิปใหม่" แล้วจางหายเอง
 * เห็นได้จากอีกฝั่งของร้าน และเห็นแม้บนมือถือกำลังดูคอลัมน์อื่นอยู่
 * (ใส่ key ใหม่ทุกครั้งที่มีสลิปใหม่ เพื่อให้อนิเมชันเริ่มใหม่)
 */
export function NewOrderStamp({ order, onDone, onOpen }: NewOrderStampProps) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const fade = setTimeout(() => setLeaving(true), HOLD_MS);
    const done = setTimeout(onDone, HOLD_MS + FADE_OUT_MS);
    return () => {
      clearTimeout(fade);
      clearTimeout(done);
    };
  }, [onDone]);

  return (
    <div
      role="alert"
      onClick={onDone}
      className={cn(
        "fixed inset-0 z-50 grid place-items-center bg-black/60 p-4",
        leaving ? "stamp-leaving" : "stamp-backdrop",
      )}
    >
      <div className="stamp-ticket w-full max-w-sm">
        {/* daylight-art: ตั๋วกระดาษสีครีม ตัวหนังสือเข้ม เด่นบนพื้นเข้ม */}
        <div className="daylight-art stamp-shudder overflow-hidden rounded-xl bg-card text-card-foreground shadow-2xl">
          {/* ลายไม้ฉลุประจำร้าน เป็นหัวตั๋ว */}
          <div aria-hidden="true" className="fretwork" />
          <div className="px-6 pt-6 pb-7 text-center">
            <p className="font-heading text-5xl font-semibold tabular-nums sm:text-6xl">{order.orderNo}</p>

            <div className="relative mt-5 inline-block">
              <span
                aria-hidden="true"
                className="stamp-ink pointer-events-none absolute inset-0 rounded-md border-[3px] border-shutter"
              />
              {/* ตรายางกรอบเส้นคู่ */}
              <span className="stamp-mark block rounded-md border-[3px] border-shutter px-5 py-1 font-heading text-3xl font-semibold text-shutter shadow-[inset_0_0_0_3px_var(--card),inset_0_0_0_5px_var(--shutter)]">
                สลิปใหม่
              </span>
            </div>

            <p className="mt-5 text-muted-foreground">
              {FULFILLMENT_LABELS[order.fulfillment]} {order.pieces.toLocaleString("th-TH")} ชิ้น
            </p>
            {order.extra > 0 ? (
              <p className="mt-1 text-sm font-medium">และสลิปใหม่อีก {order.extra} ใบ</p>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          className="mx-auto mt-4 block min-h-11 rounded-lg bg-card px-6 text-base font-medium text-foreground shadow-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          ไปตรวจสลิป
        </button>
      </div>
    </div>
  );
}
