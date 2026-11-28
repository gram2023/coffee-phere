import { Ban, CircleCheck } from "lucide-react";

/** สถานะเปิด/ปิดขาย แสดงทั้งไอคอนและข้อความ (ไม่สื่อด้วยสีอย่างเดียว) */
export function AvailabilityBadge({ available }: { available: boolean }) {
  return available ? (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-shutter">
      <CircleCheck className="size-4" aria-hidden="true" />
      เปิดขาย
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground">
      <Ban className="size-4" aria-hidden="true" />
      ปิดขาย
    </span>
  );
}
