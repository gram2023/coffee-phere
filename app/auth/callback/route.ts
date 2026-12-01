import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { pathAfterLogin, safeNextPath } from "@/lib/auth/routes";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const EMAIL_OTP_TYPES: EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

/**
 * ที่อยู่เว็บที่เบราว์เซอร์เรียกเข้ามาจริง (จาก header Host)
 * ไม่ใช้ request.nextUrl.origin เพราะในโหมด dev มันเป็น localhost เสมอ
 * ทำให้มือถือที่เข้ามาทาง IP ของคอม (เช่น 192.168.1.103:3000) ถูกพาไป localhost แล้วเปิดไม่ขึ้น
 */
function requestOrigin(request: NextRequest): string {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return request.nextUrl.origin;
  const proto =
    request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  return `${proto}://${host}`;
}

/**
 * ปลายทางของลิงก์จาก Supabase:
 * - กลับมาจาก Google (?code=...)
 * - กดลิงก์ยืนยันอีเมล / ลิงก์ลืมรหัสผ่าน (?code=... หรือ ?token_hash=...&type=...)
 * แลกเป็น session ล็อกอิน แล้วพาไปหน้า ?next=
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const origin = requestOrigin(request);
  const next = safeNextPath(url.searchParams.get("next"));
  const toLogin = (error: string) =>
    NextResponse.redirect(new URL(`/login?error=${error}`, origin));

  // ผู้ให้บริการ (เช่น Google) หรือ Supabase แจ้ง error กลับมา
  const providerError =
    url.searchParams.get("error_description") ?? url.searchParams.get("error");
  if (providerError) {
    return toLogin(/GMAIL_ONLY|saving new user/i.test(providerError) ? "gmail_only" : "callback");
  }

  if (!isSupabaseConfigured()) return toLogin("config");

  const supabase = await createClient();
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // ล็อกอินด้วย Google: แอดมิน/พนักงานไปหลังร้าน (ถ้าไม่ได้ขอหน้าอื่นไว้)
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      return NextResponse.redirect(new URL(pathAfterLogin(next, profile?.role), origin));
    }
    console.error("[auth:callback] exchange failed", error.code ?? "no_code");
  } else if (tokenHash && type && EMAIL_OTP_TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, origin));
    console.error("[auth:callback] verify failed", error.code ?? "no_code");
  }

  return toLogin("link");
}
