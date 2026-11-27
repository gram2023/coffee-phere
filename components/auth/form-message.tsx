import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info } from "lucide-react";

import { cn } from "@/lib/utils";

type Tone = "error" | "success" | "info";

const TONE_STYLES: Record<Tone, string> = {
  error: "border-destructive/30 bg-destructive/5 text-destructive",
  success: "border-olive/30 bg-accent/60 text-accent-foreground",
  info: "border-crema bg-crema/20 text-foreground",
};

const TONE_ICONS = { error: CircleAlert, success: CircleCheck, info: Info } as const;

/** กล่องข้อความแจ้งผล ใช้ทั้งไอคอนและข้อความ (ไม่สื่อด้วยสีอย่างเดียว) */
export function FormMessage({ tone, children }: { tone: Tone; children: ReactNode }) {
  const Icon = TONE_ICONS[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed",
        TONE_STYLES[tone],
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
