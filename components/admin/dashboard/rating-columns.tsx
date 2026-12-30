"use client";

import { useState } from "react";

import { ChartTooltip } from "@/components/admin/dashboard/chart-tooltip";
import type { RatingDay } from "@/lib/admin/dashboard";

const TICKS = [10, 5, 0];

/** ตำแหน่งจากบน (%) ของค่าบนแกน 0–10 */
function topOf(value: number): string {
  return `${(1 - value / 10) * 100}%`;
}

/**
 * คะแนนเฉลี่ยรายวัน 7 วัน: แท่งแนวตั้งสีเดียว แกน 0–10 คงที่ (ไม่ซูมแกน จะได้ไม่ดูขึ้นลงเกินจริง)
 * ติดตัวเลขเฉพาะวันล่าสุดที่มีคะแนน ที่เหลือดูจากแกน ป้ายตอนชี้ หรือตาราง
 */
export function RatingColumns({ days }: { days: RatingDay[] }) {
  const [active, setActive] = useState<string | null>(null);
  const lastWithData = days.findLastIndex((day) => day.average !== null);

  return (
    <figure className="space-y-2">
      <div className="flex gap-2">
        <div aria-hidden="true" className="relative h-40 w-5 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
          {TICKS.map((tick) => (
            <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ top: topOf(tick) }}>
              {tick}
            </span>
          ))}
        </div>

        <div className="relative h-40 flex-1">
          {TICKS.map((tick) => (
            <div
              key={tick}
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-border"
              style={{ top: topOf(tick) }}
            />
          ))}

          <ol className="absolute inset-0 grid grid-cols-7">
            {days.map((day, index) => {
              const isActive = active === day.key;
              const label = `${day.weekday} ${day.date}`;
              const align = index < 2 ? "start" : index > days.length - 3 ? "end" : "center";
              return (
                <li
                  key={day.key}
                  tabIndex={0}
                  aria-label={
                    day.average !== null
                      ? `${label} เฉลี่ย ${day.average} จาก ${day.count} คะแนน`
                      : `${label} ไม่มีคะแนน`
                  }
                  onPointerEnter={() => setActive(day.key)}
                  onPointerLeave={() => setActive((current) => (current === day.key ? null : current))}
                  onFocus={() => setActive(day.key)}
                  onBlur={() => setActive((current) => (current === day.key ? null : current))}
                  className="relative flex items-end justify-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {day.average !== null ? (
                    <span
                      aria-hidden="true"
                      className="relative block w-full max-w-6 rounded-t-[4px] bg-chart-1 transition-opacity"
                      style={{
                        height: `max(2px, ${day.average * 10}%)`,
                        opacity: active && !isActive ? 0.55 : 1,
                      }}
                    >
                      {index === lastWithData ? (
                        <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-xs font-semibold tabular-nums">
                          {day.average}
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                  {isActive ? (
                    <ChartTooltip
                      value={day.average !== null ? `${day.average} คะแนน` : "ไม่มีคะแนน"}
                      detail={day.average !== null ? `${label} เฉลี่ยจาก ${day.count} คะแนน` : label}
                      align={align}
                      className="top-0 -translate-y-full"
                    />
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <ol aria-hidden="true" className="ml-7 grid grid-cols-7 text-center text-xs text-muted-foreground">
        {days.map((day) => (
          <li key={day.key}>
            <span className="block font-medium text-foreground">{day.weekday}</span>
            <span className="block">{day.date}</span>
          </li>
        ))}
      </ol>

      <figcaption className="sr-only">คะแนนเฉลี่ยรายวัน 7 วันล่าสุด จากคะแนนเต็ม 10</figcaption>

      <details className="pt-2 text-sm">
        <summary className="cursor-pointer rounded-sm text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          ดูเป็นตาราง
        </summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="py-1.5 font-medium">วัน</th>
              <th scope="col" className="py-1.5 text-right font-medium">เฉลี่ย</th>
              <th scope="col" className="py-1.5 text-right font-medium">จำนวนคะแนน</th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.key} className="border-b last:border-0">
                <th scope="row" className="py-1.5 font-normal">
                  {day.weekday} {day.date}
                </th>
                <td className="py-1.5 text-right tabular-nums">{day.average ?? "–"}</td>
                <td className="py-1.5 text-right tabular-nums">{day.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
