import Link from "next/link";
import { Coffee } from "lucide-react";

import { shopInfo } from "@/lib/shop-data";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  /** "inverse" ใช้บนพื้นสีเข้ม เช่น footer */
  tone?: "default" | "inverse";
};

export function BrandLogo({ className, tone = "default" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-9 place-items-center rounded-full",
          tone === "inverse"
            ? "bg-crema text-espresso"
            : "bg-primary text-primary-foreground",
        )}
      >
        <Coffee className="size-5" />
      </span>
      <span className="font-heading text-base font-semibold leading-none sm:text-lg">
        {shopInfo.name}
      </span>
    </Link>
  );
}
