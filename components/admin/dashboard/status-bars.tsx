"use client";

import { useState } from "react";

import { ChartTooltip } from "@/components/admin/dashboard/chart-tooltip";
import type { StatusCount } from "@/lib/admin/dashboard";

/** ที่เว้นไว้ให้ตัวเลขท้ายแท่ง (แท่งยาวสุดจะไม่ทับตัวเลข) */
const VALUE_SPACE = "2.75rem";

/**
 * ออร์เดอร์วันนี้แยกตามสถานะ: แท่งแนวนอนสีเดียว เรียงตามขั้นตอน (ไม่เรียงตามมากน้อย)
 * ตัวเลขอยู่ท้ายแท่ง ชี้หรือกด Tab เพื่อดูสัดส่วนเป็น %
 */
export function StatusBars({ counts, total }: { counts: StatusCount[]; total: number }) {
  const [active, setActive] = useState<string | null>(null);
  const max = Math.max(1, ...counts.map((item) => item.count));

  return (
    <ul className="space-y-0.5">
      {counts.map((item) => {
        const share = total > 0 ? Math.round((item.count / total) * 100) : 0;
        const isActive = active === item.key;
        return (
          <li
            key={item.key}
            tabIndex={0}
            aria-label={`${item.label} ${item.count} ออร์เดอร์ (${share}%)`}
            onPointerEnter={() => setActive(item.key)}
            onPointerLeave={() => setActive((current) => (current === item.key ? null : current))}
            onFocus={() => setActive(item.key)}
            onBlur={() => setActive((current) => (current === item.key ? null : current))}
            className="relative grid grid-cols-[8.5rem_1fr] items-center gap-3 rounded-md px-2 py-1.5 outline-none transition-colors hover:bg-secondary/40 focus-visible:ring-3 focus-visible:ring-ring/50 sm:grid-cols-[9.5rem_1fr]"
          >
            <span className="text-sm">{item.label}</span>
            {/* เส้นฐานเดียวกันทุกแถว แท่งงอกจากเส้นนี้ */}
            <span className="flex h-6 items-center gap-2 border-l border-border">
              {item.count > 0 ? (
                <span
                  aria-hidden="true"
                  className="block h-4 rounded-r-[4px] bg-chart-1 transition-opacity"
                  style={{
                    width: `calc((100% - ${VALUE_SPACE}) * ${item.count / max})`,
                    opacity: active && !isActive ? 0.55 : 1,
                  }}
                />
              ) : null}
              <span aria-hidden="true" className="text-sm font-medium tabular-nums">
                {item.count}
              </span>
            </span>
            {isActive ? (
              <ChartTooltip
                value={`${item.count} ออร์เดอร์`}
                detail={`${item.label} ${share}% ของออร์เดอร์วันนี้`}
                align="start"
                className="bottom-full mb-1 left-[9rem]"
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
