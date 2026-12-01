"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  authErrorMessage,
  hasErrors,
  isGmail,
  readEmail,
  readText,
  validateNewPassword,
  type AuthField,
  type AuthFormState,
} from "@/lib/auth/form";
import { pathAfterLogin, safeNextPath } from "@/lib/auth/routes";
import { createClient, SupabaseNotConfiguredError } from "@/lib/supabase/server";

const NOT_CONFIGURED_STATE: AuthFormState = {
  status: "error",
  message: "ระบบสมาชิกยังไม่พร้อมใช้งาน (ยังไม่ได้เชื่อม Supabase)",
};

/**
 * URL ของเว็บที่ผู้ใช้เปิดอยู่จริง ใช้สร้างลิงก์ในอีเมลและลิงก์กลับจาก Google
 * ใช้ Origin ของคำขอก่อน เพื่อให้เปิดจากมือถือผ่าน IP ของคอม (เช่น 192.168.1.103:3000)
 * แล้วกลับมาที่เดิมได้ ถ้าใช้ localhost มือถือจะหาไม่เจอ
 * ปลอดภัยเพราะ Supabase พากลับได้เฉพาะ URL ที่อยู่ใน Redirect URLs เท่านั้น
 * (ถ้าไม่อยู่ในรายการ Supabase จะใช้ Site URL แทน) และ Next.js ตรวจว่า Origin ตรงกับ Host
 */
async function siteOrigin(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin && origin !== "null") return origin;
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, "");
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

async function callbackUrl(next: string): Promise<string> {
  return `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(next)}`;
}

/** สร้าง client ถ้ายังไม่ได้ตั้งค่า Supabase คืน null (ฟอร์มจะแสดงข้อความแทนการพัง) */
async function tryCreateClient() {
  try {
    return await createClient();
  } catch (error) {
    if (error instanceof SupabaseNotConfiguredError) return null;
    throw error;
  }
}

function logUnexpected(action: string, error: { code?: string; message: string }) {
  // บันทึกเฉพาะรหัส error ไม่บันทึกอีเมลหรือรหัสผ่าน
  console.error(`[auth:${action}]`, error.code ?? "no_code", error.message);
}

// ---------------------------------------------------------------------
// เข้าสู่ระบบด้วยอีเมล + รหัสผ่าน
// ---------------------------------------------------------------------
export async function signInWithPassword(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = readEmail(formData);
  const password = readText(formData, "password");
  const next = safeNextPath(readText(formData, "next"));

  const fieldErrors: Partial<Record<AuthField, string>> = {};
  if (!email) fieldErrors.email = "กรุณากรอกอีเมล";
  if (!password) fieldErrors.password = "กรุณากรอกรหัสผ่าน";
  if (hasErrors(fieldErrors)) return { status: "error", fieldErrors, values: { email } };

  const supabase = await tryCreateClient();
  if (!supabase) return { ...NOT_CONFIGURED_STATE, values: { email } };

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (!error.code) logUnexpected("sign-in", error);
    return { status: "error", message: authErrorMessage(error), values: { email } };
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  redirect(pathAfterLogin(next, profile?.role));
}

// ---------------------------------------------------------------------
// สมัครสมาชิกด้วย Gmail: ลูกค้าตั้งรหัสผ่านเอง แล้ว Supabase ส่ง "ลิงก์ยืนยัน" ไปที่อีเมล
// (ไม่มีการส่งรหัสผ่านทางอีเมลเด็ดขาด)
// ---------------------------------------------------------------------
export async function signUpWithEmail(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const fullName = readText(formData, "fullName").trim();
  const email = readEmail(formData);
  const password = readText(formData, "password");
  const confirmPassword = readText(formData, "confirmPassword");
  const next = safeNextPath(readText(formData, "next"));
  const values = { fullName, email };

  const fieldErrors: Partial<Record<AuthField, string>> = {};
  if (!fullName) fieldErrors.fullName = "กรุณากรอกชื่อ";
  else if (fullName.length > 100) fieldErrors.fullName = "ชื่อยาวเกิน 100 ตัวอักษร";
  if (!email) fieldErrors.email = "กรุณากรอกอีเมล";
  else if (!isGmail(email)) fieldErrors.email = "ใช้ได้เฉพาะอีเมล @gmail.com";
  Object.assign(fieldErrors, validateNewPassword(password, confirmPassword));
  if (hasErrors(fieldErrors)) return { status: "error", fieldErrors, values };

  const supabase = await tryCreateClient();
  if (!supabase) return { ...NOT_CONFIGURED_STATE, values };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: await callbackUrl(next),
      data: { full_name: fullName },
    },
  });
  if (error) {
    if (!error.code) logUnexpected("sign-up", error);
    return { status: "error", message: authErrorMessage(error), values };
  }

  // ถ้าใน Supabase ปิด "Confirm email" ไว้ จะได้ session ทันที → เข้าระบบเลย
  if (data.session) redirect(next);

  // ข้อความเดียวกันทั้งกรณีอีเมลใหม่และอีเมลที่เคยสมัครแล้ว
  // (Supabase ไม่บอกว่าอีเมลนี้มีอยู่แล้ว เพื่อกันคนสุ่มเช็กอีเมลของผู้อื่น)
  return {
    status: "success",
    message: `เราส่งลิงก์ยืนยันไปที่ ${email} แล้ว กรุณาเปิดอีเมลแล้วกดลิงก์เพื่อเปิดใช้บัญชี (ถ้าไม่เจอ ลองดูในโฟลเดอร์สแปม)`,
    values: { email },
  };
}

// ---------------------------------------------------------------------
// เข้าสู่ระบบ/สมัครด้วย Google (บัญชีที่ไม่ใช่ @gmail.com จะถูกฐานข้อมูลปฏิเสธ)
// ---------------------------------------------------------------------
export async function signInWithGoogle(formData: FormData): Promise<void> {
  const next = safeNextPath(readText(formData, "next"));
  const supabase = await tryCreateClient();
  if (!supabase) redirect("/login?error=config");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: await callbackUrl(next),
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) {
    if (error) logUnexpected("google", error);
    redirect(`/login?error=google&next=${encodeURIComponent(next)}`);
  }

  redirect(data.url);
}

// ---------------------------------------------------------------------
// ลืมรหัสผ่าน: ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่อีเมล
// ---------------------------------------------------------------------
export async function requestPasswordReset(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = readEmail(formData);
  if (!email) return { status: "error", fieldErrors: { email: "กรุณากรอกอีเมล" } };
  if (!isGmail(email)) {
    return { status: "error", fieldErrors: { email: "ใช้ได้เฉพาะอีเมล @gmail.com" }, values: { email } };
  }

  const supabase = await tryCreateClient();
  if (!supabase) return { ...NOT_CONFIGURED_STATE, values: { email } };

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: await callbackUrl("/reset-password"),
  });
  if (error?.code === "over_email_send_rate_limit" || error?.code === "over_request_rate_limit") {
    return { status: "error", message: authErrorMessage(error), values: { email } };
  }
  if (error) logUnexpected("reset-request", error);

  // ตอบแบบเดียวกันเสมอ ไม่บอกว่าอีเมลนี้เป็นสมาชิกหรือไม่
  return {
    status: "success",
    message: `ถ้า ${email} เป็นสมาชิกของร้าน เราได้ส่งลิงก์ตั้งรหัสผ่านใหม่ไปแล้ว กรุณาเปิดลิงก์ในเบราว์เซอร์นี้`,
    values: { email },
  };
}

// ---------------------------------------------------------------------
// ตั้งรหัสผ่านใหม่ (หลังกดลิงก์จากอีเมล ระบบจะล็อกอินให้ชั่วคราวก่อน)
// ---------------------------------------------------------------------
export async function updatePassword(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const password = readText(formData, "password");
  const confirmPassword = readText(formData, "confirmPassword");

  const fieldErrors = validateNewPassword(password, confirmPassword);
  if (hasErrors(fieldErrors)) return { status: "error", fieldErrors };

  const supabase = await tryCreateClient();
  if (!supabase) return NOT_CONFIGURED_STATE;

  // เช็กสิทธิ์ในตัว action เอง ไม่เชื่อว่าหน้าเว็บกันไว้แล้ว
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) {
    return {
      status: "error",
      message: "ลิงก์หมดอายุแล้ว กรุณากด “ลืมรหัสผ่าน” เพื่อขอลิงก์ใหม่",
    };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (!error.code) logUnexpected("update-password", error);
    return { status: "error", message: authErrorMessage(error) };
  }

  return { status: "success", message: "ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว" };
}

// ---------------------------------------------------------------------
// ออกจากระบบ
// ---------------------------------------------------------------------
export async function signOut(): Promise<void> {
  const supabase = await tryCreateClient();
  if (supabase) {
    const { error } = await supabase.auth.signOut();
    if (error) logUnexpected("sign-out", error);
  }
  redirect("/");
}
