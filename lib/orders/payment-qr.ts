import "server-only";

import { toDataURL } from "qrcode";

import { promptPayPayload } from "@/lib/promptpay";

/**
 * รูป QR พร้อมเพย์ตามยอดของออร์เดอร์ (PNG แบบ data URL)
 * สร้างที่เซิร์ฟเวอร์ เบราว์เซอร์ของลูกค้าจึงไม่ต้องโหลดไลบรารี QR
 * ใช้เป็นทั้งรูปที่แสดงและไฟล์ที่กด "บันทึกรูป QR"
 */
export function promptPayQrDataUrl(promptPayId: string, amount: number): Promise<string> {
  return toDataURL(promptPayPayload(promptPayId, amount), {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 480,
    color: { dark: "#000000", light: "#ffffff" },
  });
}
