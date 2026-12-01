import { ROAST_LABELS, ROAST_STEPS } from "@/lib/catalog";
import type { RoastLevel } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

/** ระดับการคั่วเป็นแถบ 3 ขั้น (อ่อน/กลาง/เข้ม) พร้อมข้อความกำกับ */
export function RoastScale({ level }: { level: RoastLevel }) {
  const steps = ROAST_STEPS[level];
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className="flex gap-1">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={cn("h-1.5 w-5 rounded-full", step <= steps ? "bg-foreground" : "bg-input")}
          />
        ))}
      </span>
      <span>{ROAST_LABELS[level]}</span>
    </span>
  );
}
