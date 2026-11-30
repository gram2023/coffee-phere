/* global self */
// Service worker ของร้าน ใช้แสดงการแจ้งเตือนสถานะออร์เดอร์เท่านั้น
// - ไม่แคชหน้าเว็บ และไม่ยุ่งกับการโหลดหน้า (ไม่มี fetch handler)
// - ต้องมีไฟล์นี้เพราะ Chrome บน Android แสดงแจ้งเตือนได้ผ่าน service worker เท่านั้น
// - ลงทะเบียนเมื่อลูกค้ากด "เปิดเสียงแจ้งเตือน" ในหน้าออร์เดอร์ (components/notify/use-order-alerts.ts)

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// แตะการแจ้งเตือน → กลับไปที่หน้าออร์เดอร์ (ถ้าเปิดค้างไว้ใช้แท็บเดิม)
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const path = (event.notification.data && event.notification.data.url) || "/orders";
  const target = new URL(path, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const existing = windows.find((client) => client.url === target);
      if (existing) return existing.focus();
      return self.clients.openWindow(target);
    }),
  );
});
