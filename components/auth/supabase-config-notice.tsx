import { FormMessage } from "@/components/auth/form-message";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** แสดงเฉพาะตอนยังไม่ได้ใส่ค่า Supabase ใน .env.local */
export function SupabaseConfigNotice() {
  if (isSupabaseConfigured()) return null;
  return (
    <FormMessage tone="info">
      ยังไม่ได้เชื่อม Supabase ระบบสมาชิกจึงยังใช้งานไม่ได้
      ทำตามคู่มือในไฟล์ <code className="font-mono text-xs">supabase/SETUP.md</code>
    </FormMessage>
  );
}
