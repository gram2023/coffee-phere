import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";

import { HideOrderDialog } from "@/components/orders/hide-order-dialog";
import { formatBaht } from "@/lib/catalog";
import { FULFILLMENT_LABELS, formatThaiDateTime, ORDER_STATUS_LABELS } from "@/lib/orders/form";
import type { MyOrderListItem } from "@/lib/orders/queries";
import type { OrderStatus } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

/** สีป้ายสถานะ (มีข้อความกำกับเสมอ ไม่สื่อด้วยสีอย่างเดียว) */
function statusTone(status: OrderStatus): string {
  switch (status) {
    case "pending_payment":
    case "rejected":
      return "bg-destructive/10 text-destructive";
    case "ready":
    case "delivering":
      return "bg-shutter text-shutter-foreground";
    case "completed":
    case "cancelled":
      return "bg-muted text-muted-foreground";
    default:
      return "bg-secondary text-secondary-foreground";
  }
}

/** รายการออร์เดอร์ แตะเพื่อดูรายละเอียดและติดตามสถานะ (ออร์เดอร์ที่ยกเลิกแล้วมีปุ่มลบออกจากรายการ) */
export function MyOrderList({ orders }: { orders: MyOrderListItem[] }) {
  return (
    <ul className="space-y-3">
      {orders.map((order) => (
        // กรอบการ์ดอยู่ที่ li: ปุ่มลบวางข้างลิงก์ได้ (ปุ่มซ้อนในลิงก์ไม่ได้)
        <li key={order.id} className="flex items-center gap-1 rounded-2xl border bg-card">
          <Link
            href={`/orders/${order.id}`}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-4 outline-none transition-colors hover:bg-secondary/40 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-heading text-2xl font-extrabold tabular-nums">{order.order_no}</span>
                <span className="flex flex-wrap items-center gap-1.5">
                  {order.needsRating ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose px-3 py-0.5 text-sm font-medium text-rose-foreground">
                      <Star className="size-3.5" aria-hidden="true" />
                      รอให้คะแนน
                    </span>
                  ) : null}
                  <span className={cn("rounded-full px-3 py-0.5 text-sm font-medium", statusTone(order.status))}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </span>
              </div>
              {order.summary ? <p className="truncate text-sm">{order.summary}</p> : null}
              <p className="flex flex-wrap justify-between gap-x-3 text-sm text-muted-foreground">
                <span>
                  {formatThaiDateTime(order.created_at)} · {FULFILLMENT_LABELS[order.fulfillment]}
                </span>
                <span className="font-medium text-foreground tabular-nums">{formatBaht(order.total)}</span>
              </p>
            </div>
            <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
          {order.status === "cancelled" ? (
            <div className="pr-2">
              <HideOrderDialog orderId={order.id} orderNo={order.order_no} />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
