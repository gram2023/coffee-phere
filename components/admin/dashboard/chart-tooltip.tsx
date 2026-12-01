import { cn } from "@/lib/utils";

type ChartTooltipProps = {
  /** ตัวเลขที่ผู้อ่านอยากรู้ (ตัวหนา เด่นสุด) */
  value: string;
  /** รายละเอียดรอง เช่น ชื่อหมวด หรือวันที่ */
  detail: string;
  /** ชิดซ้าย/ขวาสำหรับแท่งริมกราฟ ป้ายจะได้ไม่ล้นออกนอกจอ */
  align?: "start" | "center" | "end";
  className?: string;
};

/** ป้ายบอกค่าตอนชี้หรือกด Tab ไปที่แท่ง (ค่าเดียวกันดูได้จากตัวเลขบนกราฟหรือตารางด้วย) */
export function ChartTooltip({ value, detail, align = "center", className }: ChartTooltipProps) {
  return (
    <span
      role="tooltip"
      className={cn(
        "pointer-events-none absolute z-10 rounded-md border bg-popover px-3 py-2 text-left whitespace-nowrap text-popover-foreground shadow-md",
        align === "center" && "left-1/2 -translate-x-1/2",
        align === "start" && "left-0",
        align === "end" && "right-0",
        className,
      )}
    >
      <span className="block text-base font-semibold tabular-nums">{value}</span>
      <span className="block text-xs text-muted-foreground">{detail}</span>
    </span>
  );
}
