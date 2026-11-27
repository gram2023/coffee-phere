// ชนิดข้อมูลและตัวช่วยของฟอร์มล็อกอิน/สมัคร (ใช้ได้ทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์)

export type AuthField = "fullName" | "email" | "password" | "confirmPassword";

export type AuthFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<AuthField, string>>;
  /** ค่าที่กรอกไว้ ส่งกลับไปเติมในฟอร์มเมื่อมี error (ไม่ส่งรหัสผ่านกลับ) */
  values?: { fullName?: string; email?: string };
};

export const initialAuthFormState: AuthFormState = { status: "idle" };

export const PASSWORD_MIN_LENGTH = 8;
/** Supabase ตัดรหัสผ่านที่ยาวเกิน 72 ไบต์ จึงจำกัดไว้ */
export const PASSWORD_MAX_LENGTH = 72;

const GMAIL_PATTERN = /^[^\s@]+@gmail\.com$/;

export function isGmail(email: string): boolean {
  return GMAIL_PATTERN.test(email);
}

export function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export function readEmail(formData: FormData): string {
  return readText(formData, "email").trim().toLowerCase();
}

/** ตรวจรหัสผ่านใหม่ + ช่องยืนยัน คืนข้อความ error ของแต่ละช่อง */
export function validateNewPassword(
  password: string,
  confirmPassword: string,
): Partial<Record<AuthField, string>> {
  const errors: Partial<Record<AuthField, string>> = {};
  if (password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `รหัสผ่านต้องมีอย่างน้อย ${PASSWORD_MIN_LENGTH} ตัวอักษร`;
  } else if (new TextEncoder().encode(password).length > PASSWORD_MAX_LENGTH) {
    errors.password = "รหัสผ่านยาวเกินไป";
  }
  if (!confirmPassword) {
    errors.confirmPassword = "กรุณากรอกรหัสผ่านอีกครั้ง";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "รหัสผ่านทั้งสองช่องไม่ตรงกัน";
  }
  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}

/** แปลง error จาก Supabase Auth เป็นข้อความภาษาไทยที่ผู้ใช้เข้าใจ */
export function authErrorMessage(error: { code?: string; message: string }): string {
  switch (error.code) {
    case "invalid_credentials":
      return "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
    case "email_not_confirmed":
      return "ยังไม่ได้ยืนยันอีเมล กรุณากดลิงก์ยืนยันในอีเมลที่เราส่งไปก่อน";
    case "weak_password":
      return "รหัสผ่านง่ายเกินไป ลองใช้ตัวอักษรผสมตัวเลขให้ยาวขึ้น";
    case "same_password":
      return "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม";
    case "user_already_exists":
    case "email_exists":
      return "อีเมลนี้สมัครไว้แล้ว ลองเข้าสู่ระบบ หรือกด “ลืมรหัสผ่าน”";
    case "over_email_send_rate_limit":
      return "ส่งอีเมลบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่";
    case "over_request_rate_limit":
      return "ลองบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่";
    case "signup_disabled":
      return "ร้านปิดรับสมัครสมาชิกชั่วคราว";
    case "email_address_invalid":
      return "อีเมลนี้ใช้ไม่ได้ กรุณาตรวจสอบอีกครั้ง";
    case "user_banned":
      return "บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อร้าน";
    case "session_not_found":
    case "session_expired":
      return "ลิงก์หรือการเข้าสู่ระบบหมดอายุแล้ว กรุณาลองใหม่อีกครั้ง";
    case "reauthentication_needed":
      return "เพื่อความปลอดภัย กรุณาออกจากระบบแล้วใช้ “ลืมรหัสผ่าน” เพื่อตั้งรหัสใหม่";
  }
  // trigger ในฐานข้อมูลปฏิเสธอีเมลที่ไม่ใช่ Gmail (ดู supabase/migrations)
  if (/GMAIL_ONLY|saving new user/i.test(error.message)) {
    return "ร้านรับสมัครเฉพาะอีเมล @gmail.com";
  }
  return "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง";
}
