import type { NextRequest } from "next/server";

import { handleAuthProxy } from "@/lib/supabase/proxy";

// Next.js 16 เปลี่ยนชื่อ middleware เป็น proxy (ทำงานก่อนทุก request)
export async function proxy(request: NextRequest) {
  return handleAuthProxy(request);
}

export const config = {
  matcher: [
    // ทุกหน้า ยกเว้นไฟล์ระบบของ Next.js และไฟล์รูป/ไอคอน
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)",
  ],
};
