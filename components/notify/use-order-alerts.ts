"use client";

import { useCallback } from "react";

import { useChime } from "@/components/notify/use-chime";

export type NotifyPermission = NotificationPermission | "unsupported";

export type OrderAlert = {
  title: string;
  body: string;
  /** หน้าที่จะเปิดเมื่อแตะการแจ้งเตือน */
  url: string;
};

const VIBRATE_PATTERN = [300, 150, 300, 150, 600];

function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

/** Chrome บน Android แสดงแจ้งเตือนได้ผ่าน service worker เท่านั้น (ต้องเป็น https หรือ localhost) */
function canUseServiceWorker(): boolean {
  return "serviceWorker" in navigator && window.isSecureContext;
}

/**
 * แจ้งเตือนลูกค้าเมื่อสถานะออร์เดอร์เปลี่ยน: เสียง + สั่น + การแจ้งเตือนของเครื่อง
 * ทุกอย่างทำงานเฉพาะตอนเปิดหน้าเว็บค้างไว้ (ไม่ใช่ push notification ที่เด้งแม้ปิดเว็บ)
 * - เสียงและการสั่น: เบราว์เซอร์บังคับให้ผู้ใช้กดปุ่มก่อน → enable()
 * - การแจ้งเตือน: ขออนุญาตครั้งเดียว เครื่องจำไว้ให้ (iPhone ใช้ได้เฉพาะเว็บที่เพิ่มไว้หน้าโฮม)
 */
export function useOrderAlerts() {
  const { enabled: soundOn, enable: enableSound, play } = useChime();

  /** เรียกจาก onClick เท่านั้น (ทั้งเสียงและการขออนุญาตต้องเกิดจากการกดของผู้ใช้) */
  const enable = useCallback(async (): Promise<{ soundOk: boolean; permission: NotifyPermission }> => {
    // เริ่มทั้งสองอย่างทันทีในจังหวะที่กด (Safari ไม่ยอมถ้ารอให้อย่างแรกเสร็จก่อน)
    const permissionRequest: Promise<NotifyPermission> = !notificationsSupported()
      ? Promise.resolve("unsupported")
      : Notification.permission === "default"
        ? Notification.requestPermission()
        : Promise.resolve(Notification.permission);
    const soundRequest = enableSound();
    if ("vibrate" in navigator) navigator.vibrate(80);

    const [permission, soundOk] = await Promise.all([permissionRequest, soundRequest]);
    if (permission === "granted" && canUseServiceWorker()) {
      try {
        await navigator.serviceWorker.register("/sw.js");
      } catch (error) {
        console.error("[notify] register service worker", error);
      }
    }
    return { soundOk, permission };
  }, [enableSound]);

  const alert = useCallback(
    async ({ title, body, url }: OrderAlert) => {
      play(3);
      if ("vibrate" in navigator) navigator.vibrate(VIBRATE_PATTERN);

      if (!notificationsSupported() || Notification.permission !== "granted") return;
      const options: NotificationOptions = { body, tag: url, data: { url }, icon: "/favicon.ico" };
      try {
        const registration = canUseServiceWorker()
          ? await navigator.serviceWorker.getRegistration()
          : undefined;
        if (registration) {
          await registration.showNotification(title, options);
        } else {
          new Notification(title, options);
        }
      } catch (error) {
        // เครื่องที่แสดงแจ้งเตือนไม่ได้ ยังมีเสียงและการสั่นอยู่
        console.error("[notify] show notification", error);
      }
    },
    [play],
  );

  return { soundOn, enable, alert };
}
