import Image from "next/image";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatBaht } from "@/lib/catalog";
import { formatPromptPayId } from "@/lib/promptpay";

type PromptPayCardProps = {
  /** รูป QR แบบ data URL (สร้างที่เซิร์ฟเวอร์) */
  qrDataUrl: string;
  promptPayId: string;
  amount: number;
  orderNo: string;
};

/** QR พร้อมเพย์ตามยอด พร้อมปุ่มบันทึกรูป (สำหรับคนที่จ่ายด้วยมือถือเครื่องเดียวกัน) */
export function PromptPayCard({ qrDataUrl, promptPayId, amount, orderNo }: PromptPayCardProps) {
  return (
    <section aria-labelledby="promptpay-title" className="space-y-5 rounded-xl border bg-card p-5 sm:p-6">
      <h2 id="promptpay-title" className="font-heading text-xl font-semibold">
        1. สแกนจ่ายด้วยพร้อมเพย์
      </h2>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">ยอดที่ต้องโอน</p>
        <p className="font-heading text-4xl font-semibold tabular-nums">{formatBaht(amount)}</p>
      </div>

      {/* พื้นขาวเสมอ แอปธนาคารอ่าน QR บนพื้นสีเข้มไม่ค่อยได้ */}
      <div className="mx-auto w-full max-w-64 rounded-lg bg-white p-2 shadow-sm ring-1 ring-border">
        <Image
          src={qrDataUrl}
          alt={`QR พร้อมเพย์ ออร์เดอร์ ${orderNo} ยอด ${formatBaht(amount)}`}
          width={480}
          height={480}
          unoptimized
          className="h-auto w-full"
        />
      </div>

      <p className="text-center text-sm">
        พร้อมเพย์ <span className="font-medium tabular-nums">{formatPromptPayId(promptPayId)}</span>
      </p>

      <div className="space-y-2">
        <Button asChild variant="outline" className="h-11 w-full gap-2 text-base">
          <a href={qrDataUrl} download={`${orderNo}-promptpay.png`}>
            <Download className="size-5" aria-hidden="true" />
            บันทึกรูป QR
          </a>
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          จ่ายด้วยมือถือเครื่องนี้? กด “บันทึกรูป QR” แล้วเปิดแอปธนาคาร เลือกสแกนจากรูปในเครื่อง
          ยอดเงินจะขึ้นให้เอง (หรือกดค้างที่รูป QR เพื่อบันทึก)
        </p>
      </div>
    </section>
  );
}
