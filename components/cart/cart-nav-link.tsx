"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/components/cart/use-cart";
import { Button } from "@/components/ui/button";
import { cartLink } from "@/lib/site-nav";
import { cn } from "@/lib/utils";

/** ไอคอนตะกร้าที่แถบเมนู พร้อมตัวเลขจำนวนสินค้า */
export function CartNavLink() {
  const { count, addedTick } = useCart();
  const label = count > 0 ? `${cartLink.label} (${count} ชิ้น)` : cartLink.label;

  return (
    <Button asChild variant="ghost" className="relative h-11 gap-2 px-3 text-sm">
      <Link href={cartLink.href} aria-label={label}>
        <ShoppingBag className="size-5" aria-hidden="true" />
        <span className="hidden lg:inline" aria-hidden="true">
          {cartLink.label}
        </span>
        {count > 0 ? (
          <span
            // key ใหม่ทุกครั้งที่ใส่ของ อนิเมชันจึงเริ่มใหม่
            key={addedTick}
            aria-hidden="true"
            className={cn(
              "absolute top-1 left-6 grid min-w-5 place-items-center rounded-full bg-shutter px-1 text-[0.7rem] font-semibold leading-5 text-shutter-foreground tabular-nums",
              addedTick > 0 && "cart-bump",
            )}
          >
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
