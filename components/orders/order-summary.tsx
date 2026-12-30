import { describeOptions } from "@/lib/cart";
import { formatBaht } from "@/lib/catalog";
import { FULFILLMENT_LABELS } from "@/lib/orders/form";
import type { OrderItemRow, OrderRow } from "@/lib/supabase/database.types";

/** สรุปรายการและยอดเงินของออร์เดอร์ (ใช้ในหน้าชำระเงินและหน้าติดตามออร์เดอร์) */
export function OrderSummary({
  order,
  items,
  totalLabel = "ยอดที่ต้องชำระ",
}: {
  order: OrderRow;
  items: OrderItemRow[];
  totalLabel?: string;
}) {
  return (
    <div className="space-y-4">
      <ul className="divide-y border-y">
        {items.map((item) => {
          const options = describeOptions(item);
          return (
            <li key={item.id} className="flex items-start justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="font-medium">
                  {item.name_snapshot}{" "}
                  <span className="tabular-nums text-muted-foreground">× {item.quantity}</span>
                </p>
                {options ? <p className="text-sm text-muted-foreground">{options}</p> : null}
              </div>
              <p className="shrink-0 tabular-nums">{formatBaht(item.line_total)}</p>
            </li>
          );
        })}
      </ul>

      <dl className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">ราคาสินค้า</dt>
          <dd className="tabular-nums">{formatBaht(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">ค่าส่ง</dt>
          <dd className="tabular-nums">{order.delivery_fee > 0 ? formatBaht(order.delivery_fee) : "ไม่มี"}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t pt-2">
          <dt className="font-semibold">{totalLabel}</dt>
          <dd className="font-heading text-2xl font-extrabold tabular-nums">{formatBaht(order.total)}</dd>
        </div>
      </dl>

      <dl className="grid gap-1 rounded-lg bg-secondary/60 p-4 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4">
        <dt className="text-muted-foreground">รับสินค้า</dt>
        <dd>{FULFILLMENT_LABELS[order.fulfillment]}</dd>
        <dt className="text-muted-foreground">ผู้รับ</dt>
        <dd>
          {order.customer_name}
          {order.phone ? ` โทร ${order.phone}` : ""}
        </dd>
        {order.address ? (
          <>
            <dt className="text-muted-foreground">ที่อยู่</dt>
            <dd className="whitespace-pre-line">{order.address}</dd>
          </>
        ) : null}
        {order.note ? (
          <>
            <dt className="text-muted-foreground">หมายเหตุ</dt>
            <dd>{order.note}</dd>
          </>
        ) : null}
      </dl>
    </div>
  );
}
