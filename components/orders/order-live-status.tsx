"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BellRing, CircleCheck } from "lucide-react";

import { useOrderAlerts, type NotifyPermission } from "@/components/notify/use-order-alerts";
import { Button } from "@/components/ui/button";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { subscribeWithAuth } from "@/lib/supabase/realtime";
import type { OrderStatus } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

/** สถานะที่ร้านยังต้องทำอะไรต่อ → ฟังการเปลี่ยนแปลงแบบสด */
const LIVE_STATUSES: OrderStatus[] = ["paid", "accepted", "preparing", "ready", "delivering"];
/** ยังรอสินค้าพร้อม → ชวนให้เปิดเสียงแจ้งเตือน */
const WAITING_STATUSES: OrderStatus[] = ["paid", "accepted", "preparing"];
/** โหลดหน้าใหม่อย่างน้อยทุก 1 นาที เผื่อการเชื่อมต่อสดหลุดโดยไม่รู้ตัว */
const FALLBACK_REFRESH_MS = 60_000;

type Connection = "connecting" | "live" | "offline";

/** ข้อความแจ้งเตือนเมื่อสถานะเปลี่ยนเป็นค่านี้ (null = ไม่ต้องเตือน) */
function alertText(status: OrderStatus, orderNo: string): { title: string; body: string } | null {
  switch (status) {
    case "ready":
      return { title: `${orderNo} พร้อมแล้ว`, body: "มารับที่ร้านได้เลย แสดงเลขออร์เดอร์นี้ที่เคาน์เตอร์" };
    case "delivering":
      return { title: `${orderNo} กำลังไปส่ง`, body: "ร้านส่งออร์เดอร์ออกไปแล้ว เตรียมรับสินค้าได้เลย" };
    case "rejected":
      return { title: `สลิปของ ${orderNo} ไม่ผ่าน`, body: "เปิดดูเหตุผล แล้วแนบสลิปใหม่" };
    default:
      return null;
  }
}

type OrderLiveStatusProps = {
  orderId: string;
  orderNo: string;
  status: OrderStatus;
};

/**
 * ติดตามสถานะออร์เดอร์แบบสด (Supabase Realtime: RLS ส่งให้เฉพาะเจ้าของออร์เดอร์)
 * สถานะเปลี่ยน → โหลดหน้าใหม่ และถ้าเป็น "พร้อมรับ / กำลังส่ง / สลิปไม่ผ่าน" จะเตือนด้วยเสียง สั่น และแจ้งเตือน
 * ต้องแสดงคอมโพเนนต์นี้ทุกสถานะ (ไม่งั้นจะหายไปก่อนได้เตือน)
 */
export function OrderLiveStatus({ orderId, orderNo, status }: OrderLiveStatusProps) {
  const router = useRouter();
  const { soundOn, enable, alert } = useOrderAlerts();
  const [connection, setConnection] = useState<Connection>("connecting");
  const [permission, setPermission] = useState<NotifyPermission | null>(null);
  const [soundFailed, setSoundFailed] = useState(false);
  const [previousStatus, setPreviousStatus] = useState(status);
  const [pendingAlert, setPendingAlert] = useState<{ status: OrderStatus; count: number } | null>(null);

  // สถานะใหม่มาจากการโหลดหน้า → ตั้งคิวเตือน (ปรับ state ระหว่าง render ตามแนวทางของ React)
  if (status !== previousStatus) {
    setPreviousStatus(status);
    if (alertText(status, orderNo)) {
      setPendingAlert((current) => ({ status, count: (current?.count ?? 0) + 1 }));
    }
  }

  useEffect(() => {
    if (!pendingAlert) return;
    const text = alertText(pendingAlert.status, orderNo);
    if (text) void alert({ ...text, url: `/orders/${orderId}` });
  }, [pendingAlert, alert, orderId, orderNo]);

  const live = LIVE_STATUSES.includes(status);

  useEffect(() => {
    if (!live) return;
    const supabase = createBrowserSupabase();
    if (!supabase) return;

    let disposed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const scheduleRefresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 300);
    };

    const topic = `order-${orderId}-${Math.random().toString(36).slice(2)}`;
    // ต้องรอ token ก่อน ไม่งั้น RLS จะไม่ส่งการเปลี่ยนแปลงมาให้ (ดู lib/supabase/realtime.ts)
    const unsubscribe = subscribeWithAuth(supabase, () =>
      supabase
        .channel(topic)
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${orderId}` },
          scheduleRefresh,
        )
        .subscribe((subscribeStatus) => {
          if (disposed) return;
          if (subscribeStatus === "SUBSCRIBED") {
            setConnection("live");
            // เพิ่งต่อติด (หรือต่อใหม่หลังหลุด) โหลดใหม่เผื่อพลาดอะไรไประหว่างนั้น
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
  }, [live, orderId, router]);

  if (!live) return null;

  async function handleEnable() {
    const result = await enable();
    setPermission(result.permission);
    setSoundFailed(!result.soundOk);
  }

  return (
    <div className="mt-5 space-y-3 border-t pt-5">
      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <span
          aria-hidden="true"
          className={cn("size-2 rounded-full", connection === "live" ? "bg-shutter" : "bg-muted-foreground")}
        />
        {connection === "live"
          ? "สถานะอัปเดตอัตโนมัติ"
          : connection === "connecting"
            ? "กำลังเชื่อมต่อ…"
            : "ขาดการเชื่อมต่อสด หน้านี้จะโหลดใหม่ทุก 1 นาที"}
      </p>

      {WAITING_STATUSES.includes(status) ? (
        soundOn ? (
          <p role="status" className="flex items-center justify-center gap-2 text-sm font-medium text-shutter">
            <CircleCheck className="size-4" aria-hidden="true" />
            เปิดเสียงแจ้งเตือนแล้ว เปิดหน้านี้ค้างไว้ได้เลย
          </p>
        ) : (
          <div className="space-y-2">
            <Button type="button" variant="outline" className="h-11 gap-2 px-5 text-base" onClick={handleEnable}>
              <BellRing className="size-5" aria-hidden="true" />
              เปิดเสียงแจ้งเตือน
            </Button>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-muted-foreground">
              เมื่อออร์เดอร์พร้อม เครื่องจะส่งเสียงและสั่นเตือน ต้องเปิดหน้านี้ค้างไว้
            </p>
          </div>
        )
      ) : null}

      {soundFailed ? (
        <p className="text-xs text-destructive">เครื่องนี้เปิดเสียงไม่ได้ ลองใช้ Chrome หรือ Safari รุ่นล่าสุด</p>
      ) : null}
      {permission === "denied" ? (
        <p className="text-xs text-muted-foreground">
          เบราว์เซอร์ปิดการแจ้งเตือนของเว็บนี้ไว้ จะเตือนด้วยเสียงและการสั่นแทน
        </p>
      ) : null}
    </div>
  );
}
