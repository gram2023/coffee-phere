import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { safeNextPath } from "@/lib/auth/routes";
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
 * ปลายทางของลิงก์จาก Supabase:
 * - กลับมาจาก Google (?code=...)
 * - กดลิงก์ยืนยันอีเมล / ลิงก์ลืมรหัสผ่าน (?code=... หรือ ?token_hash=...&type=...)
 * แลกเป็น session ล็อกอิน แล้วพาไปหน้า ?next=
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNextPath(url.searchParams.get("next"));
  const toLogin = (error: string) =>
    NextResponse.redirect(new URL(`/login?error=${error}`, url.origin));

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
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
    console.error("[auth:callback] exchange failed", error.code ?? "no_code");
  } else if (tokenHash && type && EMAIL_OTP_TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
    console.error("[auth:callback] verify failed", error.code ?? "no_code");
  }

  return toLogin("link");
}
