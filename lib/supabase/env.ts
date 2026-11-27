/**
 * ค่าเชื่อมต่อ Supabase จากไฟล์ .env.local
 * คืน null ถ้ายังไม่ได้ตั้งค่า (เว็บยังเปิดได้ แต่ระบบสมาชิกจะใช้ไม่ได้)
 * ต้องเขียน process.env.NEXT_PUBLIC_... ตรง ๆ แบบนี้ Next.js ถึงจะแทนค่าให้ตอน build
 */
export function getSupabaseEnv(): { url: string; publishableKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return null;
  return { url, publishableKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}
