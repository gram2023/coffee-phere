// ตัวช่วยอ่านและตรวจค่าจากฟอร์มหลังร้าน (ใช้ได้ทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์)

export type AdminFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string>;
};

export const initialAdminFormState: AdminFormState = { status: "idle" };

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** ชื่อไฟล์รูปที่ระบบอัปโหลดสร้างเอง: <uuid>.<นามสกุล> */
export const IMAGE_PATH_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|png)$/i;

export function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function readCheckbox(formData: FormData, name: string): boolean {
  return formData.get(name) === "on";
}

/**
 * ตัวเลขจำนวนเต็มจากช่องกรอก
 * - ว่าง → null
 * - ไม่ใช่จำนวนเต็มหรืออยู่นอกช่วง → "invalid"
 */
export function readInteger(
  formData: FormData,
  name: string,
  min: number,
  max: number,
): number | null | "invalid" {
  const raw = readText(formData, name).replace(/,/g, "");
  if (raw === "") return null;
  if (!/^-?\d+$/.test(raw)) return "invalid";
  const value = Number(raw);
  return value >= min && value <= max ? value : "invalid";
}

/** ข้อความแจ้งเตือนช่องตัวเลข */
export function integerError(label: string, min: number, max: number): string {
  return `${label}ต้องเป็นจำนวนเต็มตั้งแต่ ${min.toLocaleString("th-TH")} ถึง ${max.toLocaleString("th-TH")}`;
}

export function hasFieldErrors(errors: Record<string, string>): boolean {
  return Object.keys(errors).length > 0;
}
