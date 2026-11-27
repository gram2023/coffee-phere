import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

const STARS = [0, 1, 2, 3, 4];

type StarRatingProps = {
  /** คะแนน 0–5 ทศนิยมได้ เช่น 4.8 */
  value: number;
  className?: string;
};

/** แสดงดาว 5 ดวง ระบายสีตามคะแนน และมีข้อความให้โปรแกรมอ่านหน้าจออ่านได้ */
export function StarRating({ value, className }: StarRatingProps) {
  const clamped = Math.min(5, Math.max(0, value));
  const label = `${Number.isInteger(clamped) ? clamped : clamped.toFixed(1)} จาก 5 ดาว`;

  return (
    <span
      role="img"
      aria-label={label}
      // w-fit กันไม่ให้ถูกยืดเต็มความกว้าง เมื่ออยู่ในกล่อง flex แนวตั้ง
      // (ไม่งั้นแถบดาวสีส้มที่กว้างเป็น % จะคิดจากความกว้างการ์ด แล้วดาวเต็มทุกดวง)
      className={cn("relative inline-flex w-fit shrink-0", className)}
    >
      <span className="flex gap-0.5 text-border" aria-hidden="true">
        {STARS.map((i) => (
          <Star key={i} className="size-4 fill-current" />
        ))}
      </span>
      <span
        className="absolute inset-y-0 left-0 flex gap-0.5 overflow-hidden text-star"
        style={{ width: `${(clamped / 5) * 100}%` }}
        aria-hidden="true"
      >
        {STARS.map((i) => (
          <Star key={i} className="size-4 shrink-0 fill-current" />
        ))}
      </span>
    </span>
  );
}
