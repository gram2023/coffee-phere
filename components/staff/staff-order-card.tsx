"use client";

import { useActionState } from "react";
import Image from "next/image";
import { MapPin, Phone, Store, Truck } from "lucide-react";

import { FormMessage } from "@/components/auth/form-message";
import { RejectSlipDialog } from "@/components/staff/reject-slip-dialog";
import { Button } from "@/components/ui/button";
import { describeOptions } from "@/lib/cart";
import { formatBaht } from "@/lib/catalog";
import { FULFILLMENT_LABELS, initialOrderActionState } from "@/lib/orders/form";
import { setOrderStatus } from "@/lib/orders/staff-actions";
import { primaryStaffAction, STAFF_STATUS_LABELS } from "@/lib/orders/staff-flow";
import type { StaffOrder } from "@/lib/orders/staff-queries";
import type { OrderStatus } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

type StaffOrderCardProps = {
  order: StaffOrder;
  /** สลิปเพิ่งเข้ามา: กรอบกระพริบจนกว่าพนักงานจะแตะการ์ด */
  flashing: boolean;
  onSeen: () => void;
};

export function StaffOrderCard({ order, flashing, onSeen }: StaffOrderCardProps) {
  const action = primaryStaffAction(order.status, order.fulfillment);
  const isDelivery = order.fulfillment === "delivery";
  const isReview = order.status === "paid";
  const titleId = `staff-order-${order.id}`;

  return (
    <article
      aria-labelledby={titleId}
      onPointerDown={flashing ? onSeen : undefined}
      onFocus={flashing ? onSeen : undefined}
      className={cn("relative space-y-4 rounded-xl border bg-card p-4 shadow-sm", flashing && "border-teak-gold")}
    >
      {flashing ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-2xl ring-4 ring-teak-gold motion-safe:animate-pulse"
        />
      ) : null}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={titleId} className="flex items-center gap-2 font-heading text-2xl font-semibold tabular-nums">
            {order.order_no}
            {flashing ? (
              <span className="rounded-full bg-rose px-2 py-0.5 font-sans text-xs font-semibold text-rose-foreground">
                ใหม่
              </span>
            ) : null}
          </h3>
          <p className="text-sm text-muted-foreground">
            {STAFF_STATUS_LABELS[order.status]}
            {order.paidTime ? ` · แนบสลิป ${order.paidTime} น.` : ""}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium",
            isDelivery ? "bg-rose text-rose-foreground" : "bg-secondary text-secondary-foreground",
          )}
        >
          {isDelivery ? <Truck className="size-4" aria-hidden="true" /> : <Store className="size-4" aria-hidden="true" />}
          {FULFILLMENT_LABELS[order.fulfillment]}
        </span>
      </div>

      <ul className="space-y-1.5">
        {order.items.map((item) => {
          const options = describeOptions(item);
          return (
            <li key={item.id} className="flex gap-2">
              <span className="w-7 shrink-0 font-semibold tabular-nums">{item.quantity}×</span>
              <span className="min-w-0">
                {item.name_snapshot}
                {options ? <span className="block text-sm text-muted-foreground">{options}</span> : null}
              </span>
            </li>
          );
        })}
      </ul>

      {order.note ? (
        <p className="rounded-md bg-rose/40 px-3 py-2 text-sm">
          <span className="font-semibold">หมายเหตุ: </span>
          {order.note}
        </p>
      ) : null}

      <div className="space-y-1 border-t pt-3 text-sm">
        <p className="font-medium">{order.customer_name}</p>
        {order.phone ? (
          <a
            href={`tel:${order.phone.replace(/[^0-9+]/g, "")}`}
            className="inline-flex items-center gap-1.5 rounded-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Phone className="size-4" aria-hidden="true" />
            {order.phone}
          </a>
        ) : null}
        {order.address ? (
          <p className="flex gap-1.5 whitespace-pre-line text-muted-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {order.address}
          </p>
        ) : null}
        <p className="flex justify-between pt-1">
          <span className="text-muted-foreground">
            ยอดรวม{order.delivery_fee > 0 ? ` (ค่าส่ง ${formatBaht(order.delivery_fee)})` : ""}
          </span>
          <span className="font-semibold tabular-nums">{formatBaht(order.total)}</span>
        </p>
      </div>

      {isReview ? (
        <SlipPreview order={order} />
      ) : order.slipUrl ? (
        <a
          href={order.slipUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-block rounded-sm text-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          ดูสลิป
        </a>
      ) : null}

      {action ? (
        <div className="space-y-2">
          <StatusActionButton orderId={order.id} next={action.next} label={action.label} />
          {isReview ? <RejectSlipDialog orderId={order.id} orderNo={order.order_no} /> : null}
        </div>
      ) : null}
    </article>
  );
}

/** รูปสลิปให้พนักงานตรวจยอด แตะเพื่อเปิดรูปเต็มในแท็บใหม่ (ซูมได้) */
function SlipPreview({ order }: { order: StaffOrder }) {
  return (
    <div className="space-y-2">
      {order.reject_reason ? (
        <FormMessage tone="info">
          ลูกค้าแนบสลิปใหม่ (ครั้งก่อนถูกปฏิเสธเพราะ: {order.reject_reason})
        </FormMessage>
      ) : null}
      {order.slipUrl ? (
        <a
          href={order.slipUrl}
          target="_blank"
          rel="noreferrer"
          className="block rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="relative block h-64 w-full overflow-hidden rounded-lg border bg-secondary">
            <Image
              src={order.slipUrl}
              alt={`สลิปของ ${order.order_no}`}
              fill
              sizes="(min-width: 1024px) 360px, 100vw"
              unoptimized
              className="object-contain"
            />
          </span>
          <span className="mt-1 block text-center text-xs text-muted-foreground">แตะเพื่อดูรูปเต็ม</span>
        </a>
      ) : (
        <FormMessage tone="error">เปิดรูปสลิปไม่ได้ ลองกดโหลดหน้าจอใหม่</FormMessage>
      )}
      <p className="text-xs text-muted-foreground">
        ตรวจในแอปธนาคารของร้านว่าเงินเข้าจริง ยอด {formatBaht(order.total)} ก่อนกดรับออร์เดอร์
      </p>
    </div>
  );
}

function StatusActionButton({ orderId, next, label }: { orderId: string; next: OrderStatus; label: string }) {
  const [state, formAction, pending] = useActionState(setOrderStatus, initialOrderActionState);
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="order_id" value={orderId} />
      <input type="hidden" name="next" value={next} />
      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}
      <Button type="submit" className="h-13 w-full text-[17px]" disabled={pending}>
        {pending ? "กำลังบันทึก…" : label}
      </Button>
    </form>
  );
}
