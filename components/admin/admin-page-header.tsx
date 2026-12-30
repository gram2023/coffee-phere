import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type AdminPageHeaderProps = {
  title: string;
  description?: string;
  back?: { href: string; label: string };
  /** ปุ่มด้านขวา เช่น "เพิ่มเมนู" */
  action?: ReactNode;
};

export function AdminPageHeader({ title, description, back, action }: AdminPageHeaderProps) {
  return (
    <div className="page-shell pt-8 pb-6 md:pt-12">
      {back ? (
        <Link
          href={back.href}
          className="inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {back.label}
        </Link>
      ) : null}
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-3xl font-extrabold leading-snug">{title}</h1>
          {description ? (
            <p className="mt-1 leading-relaxed text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
    </div>
  );
}
