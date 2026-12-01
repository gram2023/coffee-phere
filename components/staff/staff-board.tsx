"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BellOff, BellRing, RefreshCw } from "lucide-react";

import { FormMessage } from "@/components/auth/form-message";
import { useChime } from "@/components/notify/use-chime";
import { NewOrderStamp, type StampOrder } from "@/components/staff/new-order-stamp";
import { StaffOrderCard } from "@/components/staff/staff-order-card";
import { Button } from "@/components/ui/button";
import { STAFF_COLUMNS, type StaffColumnId } from "@/lib/orders/staff-flow";
import type { StaffOrder } from "@/lib/orders/staff-queries";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { subscribeWithAuth } from "@/lib/supabase/realtime";
import { cn } from "@/lib/utils";

type Connection = "connecting" | "live" | "offline";

/** โหลดจอใหม่อย่างน้อยทุก 1 นาที เผื่อ realtime หลุดโดยไม่รู้ตัว */
const FALLBACK_REFRESH_MS = 60_000;

/** สลิปที่แนบใหม่ (รวมแนบซ้ำหลังถูกปฏิเสธ ซึ่งเวลาแนบจะเปลี่ยน) */
function reviewKeys(orders: StaffOrder[]): string[] {
  return orders.filter((order) => order.status === "paid").map((order) => `${order.id}:${order.paid_at}`);
}

/**
 * จอออร์เดอร์ของพนักงาน
 * - ข้อมูลมาจากเซิร์ฟเวอร์ เมื่อตาราง orders เปลี่ยน (Supabase Realtime) จะสั่งโหลดจอใหม่
 * - สลิปใหม่เข้ามา: ดังเสียง (ถ้าเปิดเสียงไว้) และการ์ดกระพริบจนกว่าพนักงานจะแตะ
 * - มือถือ: ดูทีละคอลัมน์ / จอใหญ่: 3 คอลัมน์
 */
export function StaffBoard({ orders }: { orders: StaffOrder[] }) {
  const router = useRouter();
  const { enabled: soundOn, enable: enableSound, disable: disableSound, play } = useChime();
  const [soundFailed, setSoundFailed] = useState(false);
  const [connection, setConnection] = useState<Connection>("connecting");
  const [activeColumn, setActiveColumn] = useState<StaffColumnId>("review");
  const [flashing, setFlashing] = useState<ReadonlySet<string>>(() => new Set());
  const [chimeCount, setChimeCount] = useState(0);
  const [previousOrders, setPreviousOrders] = useState(orders);
  /** ตั๋วประทับตรากลางจอของสลิปล่าสุด (key เปลี่ยน = อนิเมชันเริ่มใหม่) */
  const [stamp, setStamp] = useState<(StampOrder & { key: number }) | null>(null);

  // ได้ข้อมูลชุดใหม่หลังโหลดจอ → หาสลิปที่เพิ่งเข้ามาเทียบกับชุดก่อน
  // (ปรับ state ระหว่าง render ตามแนวทางของ React แทนการใช้ effect)
  if (orders !== previousOrders) {
    const before = new Set(reviewKeys(previousOrders));
    const fresh = orders.filter(
      (order) => order.status === "paid" && !before.has(`${order.id}:${order.paid_at}`),
    );
    setPreviousOrders(orders);
    if (fresh.length > 0) {
      setFlashing((current) => new Set([...current, ...fresh.map((order) => order.id)]));
      setChimeCount((count) => count + 1);
      // ออร์เดอร์เรียงตามเวลาแนบสลิป ตัวสุดท้ายคือใบล่าสุด
      const newest = fresh[fresh.length - 1];
      setStamp({
        key: chimeCount + 1,
        orderNo: newest.order_no,
        fulfillment: newest.fulfillment,
        pieces: newest.items.reduce((sum, item) => sum + item.quantity, 0),
        extra: fresh.length - 1,
      });
    }
  }

  const closeStamp = useCallback(() => setStamp(null), []);
  const openReview = useCallback(() => {
    setStamp(null);
    setActiveColumn("review");
  }, []);

  useEffect(() => {
    if (chimeCount > 0) play(2);
  }, [chimeCount, play]);

  // ฟังการเปลี่ยนแปลงของตาราง orders (RLS ส่งให้เฉพาะพนักงาน/แอดมิน)
  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;

    let disposed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // รวมการเปลี่ยนแปลงที่มาติด ๆ กันเป็นการโหลดครั้งเดียว
    const scheduleRefresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 300);
    };

    // ชื่อช่องไม่ซ้ำกันในแต่ละครั้งที่เปิด (กันชนกับช่องเก่าที่กำลังปิด)
    const topic = `staff-orders-${Math.random().toString(36).slice(2)}`;
    // ต้องรอ token ก่อน ไม่งั้น RLS จะไม่ส่งออร์เดอร์มาให้ (ดู lib/supabase/realtime.ts)
    const unsubscribe = subscribeWithAuth(supabase, () =>
      supabase
        .channel(topic)
        .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, scheduleRefresh)
        .subscribe((status) => {
          if (disposed) return;
          if (status === "SUBSCRIBED") {
            setConnection("live");
            // เพิ่งต่อติด (หรือต่อใหม่หลังหลุด) โหลดจอใหม่เผื่อพลาดอะไรไประหว่างนั้น
            scheduleRefresh();
          } else {
            setConnection("offline");
          }
        }),
    );

    const onVisible = () => {
      if (document.visibilityState === "visible") scheduleRefresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    const poll = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, FALLBACK_REFRESH_MS);

    return () => {
      disposed = true;
      clearTimeout(timer);
      clearInterval(poll);
      document.removeEventListener("visibilitychange", onVisible);
      unsubscribe();
    };
  }, [router]);

  const columns = STAFF_COLUMNS.map((column) => ({
    ...column,
    orders: orders.filter((order) => column.statuses.includes(order.status)),
  }));

  function markSeen(orderId: string) {
    setFlashing((current) => {
      const next = new Set(current);
      next.delete(orderId);
      return next;
    });
  }

  return (
    <div className="page-shell space-y-6 pt-8 pb-16 md:pt-10">
      {stamp ? <NewOrderStamp key={stamp.key} order={stamp} onDone={closeStamp} onOpen={openReview} /> : null}

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-semibold">จอออร์เดอร์</h1>
          <ConnectionStatus connection={connection} onRefresh={() => router.refresh()} />
        </div>
        {soundOn ? (
          <Button type="button" variant="ghost" className="h-11 gap-2" onClick={disableSound}>
            <BellOff className="size-5" aria-hidden="true" />
            ปิดเสียง
          </Button>
        ) : null}
      </header>

      {!soundOn ? (
        <div className="flex flex-col gap-3 rounded-xl border border-input bg-rose/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-relaxed">
            เปิดเสียงไว้ จะได้ยินทันทีที่มีสลิปใหม่เข้ามา
            <span className="block text-muted-foreground">เบราว์เซอร์บังคับให้กดใหม่ทุกครั้งที่เปิดหน้านี้</span>
          </p>
          <Button
            type="button"
            className="h-11 shrink-0 gap-2 px-5 text-base"
            onClick={async () => setSoundFailed(!(await enableSound()))}
          >
            <BellRing className="size-5" aria-hidden="true" />
            เปิดเสียงแจ้งเตือน
          </Button>
        </div>
      ) : null}
      {soundFailed && !soundOn ? (
        <FormMessage tone="error">เครื่องนี้เปิดเสียงไม่ได้ ลองเปิดหน้านี้ด้วย Chrome หรือ Safari รุ่นล่าสุด</FormMessage>
      ) : null}

      {/* มือถือ: เลือกดูทีละคอลัมน์ */}
      <div role="group" aria-label="เลือกคอลัมน์" className="grid grid-cols-3 gap-2 lg:hidden">
        {columns.map((column) => (
          <button
            key={column.id}
            type="button"
            aria-pressed={activeColumn === column.id}
            onClick={() => setActiveColumn(column.id)}
            className="flex min-h-14 flex-col items-center justify-center rounded-lg border bg-card px-2 py-2 text-center text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <span>{column.title}</span>
            <span className="tabular-nums">({column.orders.length})</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        {columns.map((column) => (
          <section
            key={column.id}
            aria-labelledby={`staff-column-${column.id}`}
            className={cn("space-y-3 lg:block", column.id !== activeColumn && "hidden")}
          >
            <h2
              id={`staff-column-${column.id}`}
              className="flex items-center justify-between gap-2 font-heading text-lg font-semibold"
            >
              {column.title}
              <span className="rounded-full bg-secondary px-2.5 py-0.5 font-sans text-sm tabular-nums">
                {column.orders.length}
              </span>
            </h2>
            {column.orders.length === 0 ? (
              <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                {column.empty}
              </p>
            ) : (
              column.orders.map((order) => (
                <StaffOrderCard
                  key={order.id}
                  order={order}
                  flashing={order.status === "paid" && flashing.has(order.id)}
                  onSeen={() => markSeen(order.id)}
                />
              ))
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

function ConnectionStatus({ connection, onRefresh }: { connection: Connection; onRefresh: () => void }) {
  if (connection === "live") {
    return (
      <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
        <span aria-hidden="true" className="size-2.5 rounded-full bg-shutter" />
        อัปเดตสด
      </p>
    );
  }
  return (
    <p role="status" className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <span aria-hidden="true" className="size-2.5 rounded-full bg-muted-foreground" />
      {connection === "connecting" ? "กำลังเชื่อมต่อ…" : "ขาดการเชื่อมต่อสด จอจะโหลดใหม่ทุก 1 นาที"}
      {connection === "offline" ? (
        <Button type="button" variant="ghost" className="h-11 gap-1.5 px-2" onClick={onRefresh}>
          <RefreshCw className="size-4" aria-hidden="true" />
          โหลดเดี๋ยวนี้
        </Button>
      ) : null}
    </p>
  );
}
