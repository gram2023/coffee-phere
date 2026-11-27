import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getRouteAccess, loginPath, safeNextPath } from "@/lib/auth/routes";
import type { Database } from "@/lib/supabase/database.types";
import { getSupabaseEnv } from "@/lib/supabase/env";

// header ที่ Supabase ใส่มาเพื่อกันไม่ให้ CDN เก็บ response ที่มี cookie ล็อกอิน
const NO_CACHE_HEADERS = ["cache-control", "expires", "pragma"];

/**
 * ทำงานก่อนทุกหน้า:
 * 1) ต่ออายุ session ล็อกอิน (เขียน cookie ใหม่ถ้า token หมดอายุ)
 * 2) กันหน้าที่ต้องล็อกอิน/ต้องมีสิทธิ์ ตามกฎใน lib/auth/routes.ts
 *
 * หมายเหตุ: นี่เป็นด่านแรกเท่านั้น หน้าเว็บและ Server Action ทุกตัวต้องเช็กสิทธิ์ซ้ำเอง
 */
export async function handleAuthProxy(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  const { pathname, search } = request.nextUrl;
  const access = getRouteAccess(pathname);

  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    // ส่ง cookie ที่เพิ่งต่ออายุไปกับการ redirect ด้วย ไม่งั้นผู้ใช้จะหลุดล็อกอิน
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    for (const name of NO_CACHE_HEADERS) {
      const value = response.headers.get(name);
      if (value) redirect.headers.set(name, value);
    }
    return redirect;
  };

  const env = getSupabaseEnv();
  if (!env) {
    // ยังไม่ได้ตั้งค่า Supabase: ถือว่ายังไม่ล็อกอิน (ปลอดภัยไว้ก่อน)
    return access.kind === "signed-in" ? redirectTo(loginPath(pathname + search)) : response;
  }

  const supabase = createServerClient<Database>(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  // getClaims ตรวจลายเซ็น token ล็อกอิน (เชื่อถือได้ ต่างจาก getSession ที่แค่อ่าน cookie)
  // ห้ามแทรกโค้ดอื่นระหว่างการสร้าง client กับบรรทัดนี้
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub ?? null;

  if (access.kind === "public") return response;

  if (access.kind === "guest-only") {
    if (!userId) return response;
    return redirectTo(safeNextPath(request.nextUrl.searchParams.get("next")));
  }

  if (!userId) return redirectTo(loginPath(pathname + search));

  if (access.roles) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();
    if (!profile || !access.roles.includes(profile.role)) {
      return redirectTo("/no-access");
    }
  }

  return response;
}
