import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** แถวเลื่อนแนวนอน (นิ้ว เมาส์ หรือปุ่มลูกศร) ไม่เลื่อนเอง ของน้อยกว่าความกว้างจอ = อยู่กลาง กำหนดความกว้างแต่ละชิ้นด้วย [&>li]:w-* */
export function ScrollRow({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <ul
      tabIndex={0}
      aria-label={label}
      className={cn(
        "-mx-4 flex snap-x scroll-px-4 justify-center-safe gap-3 overflow-x-auto px-4 pb-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:-mx-6 sm:scroll-px-6 sm:gap-4 sm:px-6 lg:-mx-8 lg:scroll-px-8 lg:px-8 [&>li]:shrink-0 [&>li]:snap-start",
        className,
      )}
    >
      {children}
    </ul>
  );
}
