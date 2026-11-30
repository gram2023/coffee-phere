import type { RealtimeChannel } from "@supabase/supabase-js";

import type { createBrowserSupabase } from "@/lib/supabase/client";

type BrowserSupabase = NonNullable<ReturnType<typeof createBrowserSupabase>>;

/**
 * subscribe Supabase Realtime หลังได้ token ของคนที่ล็อกอินแล้วเท่านั้น
 *
 * ทำไมต้องรอ: ถ้า subscribe ทันทีหลังสร้าง client (ตอนเปิดหน้า) คำขอเข้าช่อง (phx_join)
 * จะถูกสร้างและเก็บรอส่งไปแบบ "ไม่มี token" เพราะระบบล็อกอินยังโหลด session ไม่เสร็จ
 * Supabase จึงมองว่าเป็นคนไม่ได้ล็อกอิน แล้ว RLS ไม่ส่งการเปลี่ยนแปลงใด ๆ มาให้เลย
 * ทั้งที่สถานะยังขึ้น SUBSCRIBED (ทดสอบยืนยันแล้วกับ supabase-js 2.119)
 *
 * @param createChannel สร้างช่องและเรียก .subscribe() (จะถูกเรียกหลังได้ token)
 * @returns ฟังก์ชันเลิก subscribe (ใช้ใน cleanup ของ useEffect)
 */
export function subscribeWithAuth(
  supabase: BrowserSupabase,
  createChannel: () => RealtimeChannel,
): () => void {
  let channel: RealtimeChannel | null = null;
  let disposed = false;

  supabase.realtime
    .setAuth()
    .catch((error: unknown) => {
      // ได้ token ไม่สำเร็จ ยัง subscribe ต่อ (หน้าเว็บมีการโหลดใหม่ทุก 1 นาทีเป็นทางสำรอง)
      console.error("[realtime] set auth", error);
    })
    .then(() => {
      if (!disposed) channel = createChannel();
    });

  return () => {
    disposed = true;
    if (channel) void supabase.removeChannel(channel);
  };
}
