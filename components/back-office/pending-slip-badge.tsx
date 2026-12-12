"use client";

import { useEffect, useState } from "react";

import { CountBadge } from "@/components/staff/count-badge";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { subscribeWithAuth } from "@/lib/supabase/realtime";

/**
 * จำนวนสลิปที่รอตรวจ (สถานะ paid) บนแท็บ "จอออร์เดอร์" อัปเดตสด
 * แอดมินอยู่หน้าอื่นของหลังร้านก็ยังรู้ว่ามีออร์เดอร์เข้ามา
 */
export function PendingSlipBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;

    let disposed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function recount() {
      if (!supabase) return;
      const { count: paid, error } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "paid");
      // นับไม่สำเร็จ (เช่น เน็ตหลุด) เก็บตัวเลขเดิมไว้ รอนับใหม่รอบหน้า
      if (!disposed && !error) setCount(paid ?? 0);
    }
    // รวมการเปลี่ยนแปลงที่มาติด ๆ กันเป็นการนับครั้งเดียว
    const scheduleRecount = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void recount(), 300);
    };

    void recount();
    // ชื่อช่องไม่ซ้ำกันในแต่ละครั้งที่เปิด และต้องรอ token ก่อน subscribe (ดู lib/supabase/realtime.ts)
    const topic = `pending-slips-${Math.random().toString(36).slice(2)}`;
    const unsubscribe = subscribeWithAuth(supabase, () =>
      supabase
        .channel(topic)
        .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, scheduleRecount)
        .subscribe((status) => {
          if (status === "SUBSCRIBED") scheduleRecount();
        }),
    );

    const onVisible = () => {
      if (document.visibilityState === "visible") scheduleRecount();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      disposed = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      unsubscribe();
    };
  }, []);

  return <CountBadge count={count} unit="สลิปรอตรวจ" />;
}
