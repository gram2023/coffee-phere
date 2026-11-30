/**
 * สร้างข้อความพร้อมเพย์ (PromptPay) ตามมาตรฐาน EMVCo QR ของธนาคารแห่งประเทศไทย
 * ผลลัพธ์ตรงกับไลบรารี promptpay-qr ทุกตัวอักษร (ทดสอบเทียบแล้ว)
 * เขียนเองเพราะไลบรารีนั้นพ่วง package เก่าที่ไม่ได้ใช้มาอีกหลายสิบตัว
 *
 * อ้างอิง: https://github.com/dtinth/promptpay-qr (MIT) และ EMVCo Merchant-Presented QR
 * ไฟล์นี้ไม่ import อะไรเลย จึงทดสอบเทียบด้วย Node ได้ตรง ๆ
 */

const GUID_PROMPTPAY = "A000000677010111";

/** เก็บเฉพาะตัวเลข เช่น "081-234-5678" → "0812345678" */
export function normalizePromptPayId(id: string): string {
  return id.replace(/[^0-9]/g, "");
}

/**
 * รับได้ 3 แบบ: เบอร์มือถือ 10 หลัก (ขึ้นต้นด้วย 0), เลขบัตรประชาชน/ผู้เสียภาษี 13 หลัก,
 * หรือ e-Wallet ID 15 หลัก
 */
export function isValidPromptPayId(id: string): boolean {
  const digits = normalizePromptPayId(id);
  return /^0\d{9}$/.test(digits) || /^\d{13}$/.test(digits) || /^\d{15}$/.test(digits);
}

/** สำหรับแสดงผล: "0812345678" → "081-234-5678", เลข 13 หลัก → "1-2345-67890-12-3" */
export function formatPromptPayId(id: string): string {
  const digits = normalizePromptPayId(id);
  if (/^0\d{9}$/.test(digits)) return digits.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");
  if (/^\d{13}$/.test(digits)) return digits.replace(/^(\d)(\d{4})(\d{5})(\d{2})(\d)$/, "$1-$2-$3-$4-$5");
  return digits;
}

/** ช่องข้อมูลรูปแบบ EMVCo: รหัส 2 หลัก + ความยาว 2 หลัก + ค่า */
function field(id: string, value: string): string {
  return `${id}${String(value.length).padStart(2, "0")}${value}`;
}

/** CRC-16/CCITT-FALSE (poly 0x1021, เริ่มที่ 0xFFFF) ตามที่มาตรฐานกำหนด */
function crc16(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * ข้อความสำหรับใส่ใน QR
 * @param target เบอร์พร้อมเพย์ / เลขบัตร / e-Wallet ID
 * @param amount ยอดเงิน (บาท) ถ้าระบุ ลูกค้าสแกนแล้วยอดขึ้นให้เลย
 */
export function promptPayPayload(target: string, amount?: number): string {
  const digits = normalizePromptPayId(target);
  const targetType = digits.length >= 15 ? "03" : digits.length >= 13 ? "02" : "01";
  // เบอร์มือถือ: ตัด 0 ข้างหน้าเปลี่ยนเป็นรหัสประเทศ 66 แล้วเติม 0 ด้านหน้าให้ครบ 13 หลัก
  const formattedTarget =
    digits.length >= 13 ? digits : digits.replace(/^0/, "66").padStart(13, "0");

  const parts = [
    field("00", "01"),
    // 11 = QR ใช้ซ้ำได้ (ไม่มียอด), 12 = QR ใช้ครั้งเดียว (มียอด)
    field("01", amount ? "12" : "11"),
    field("29", field("00", GUID_PROMPTPAY) + field(targetType, formattedTarget)),
    field("58", "TH"),
    field("53", "764"),
    amount ? field("54", amount.toFixed(2)) : "",
  ].join("");

  const withCrcHeader = `${parts}6304`;
  return withCrcHeader + crc16(withCrcHeader);
}
