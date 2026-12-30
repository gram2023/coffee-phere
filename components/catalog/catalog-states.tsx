import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";

/** หัวหน้าเมนู/เมล็ดกาแฟ */
export function CatalogHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="page-shell pt-10 pb-6 md:pt-14">
      <h1 className="font-heading text-[clamp(2.75rem,12vw,5rem)] font-extrabold leading-[1.2]">{title}</h1>
      <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground sm:text-lg">{description}</p>
    </div>
  );
}

/** ข้อความแทนรายการ เช่น โหลดไม่สำเร็จ หรือยังไม่มีสินค้า */
export function CatalogMessage({
  title,
  children,
  tone = "empty",
}: {
  title: string;
  children: ReactNode;
  tone?: "empty" | "error";
}) {
  return (
    <div className="page-shell pb-16">
      <div
        role={tone === "error" ? "alert" : "status"}
        className="flex gap-3 rounded-2xl border border-dashed bg-card px-5 py-6"
      >
        {tone === "error" ? (
          <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
        ) : null}
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{children}</p>
        </div>
      </div>
    </div>
  );
}
