import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProtectedPage } from "@/components/auth/protected-page";
import { FadeOnChange } from "@/components/orders/fade-on-change";
import { OrderFeedback } from "@/components/orders/order-feedback";
import { OrderLiveStatus } from "@/components/orders/order-live-status";
import { OrderSummary } from "@/components/orders/order-summary";
import { Button } from "@/components/ui/button";
import {
  formatThaiDateTime,
  isAwaitingPayment,
  ORDER_STATUS_HINTS,
  ORDER_STATUS_LABELS,
} from "@/lib/orders/form";
import { getMyOrder } from "@/lib/orders/queries";

export const metadata: Metadata = { title: "ติดตามออร์เดอร์" };

export default function OrderPage({ params }: PageProps<"/orders/[id]">) {
  return (
    <ProtectedPage returnTo="/orders">{() => <OrderContent params={params} />}</ProtectedPage>
  );
}

async function OrderContent({ params }: { params: PageProps<"/orders/[id]">["params"] }) {
  const { id } = await params;
  const result = await getMyOrder(id);
  if (!result) notFound();
  const { order, items, rating } = result;
  const awaitingPayment = isAwaitingPayment(order.status);

  return (
    <div className="page-shell max-w-2xl space-y-8 pt-10 pb-16 md:pt-14">
      <header className="rounded-2xl border bg-card px-5 py-8 text-center sm:px-8">
        <p className="text-sm text-muted-foreground">เลขออร์เดอร์</p>
        <h1 className="mt-1 font-heading text-5xl font-extrabold tabular-nums sm:text-6xl">
          {order.order_no}
        </h1>
        {/* สถานะเปลี่ยนขณะเปิดหน้าค้างไว้ (อัปเดตสด) จะจางเข้า */}
        <FadeOnChange value={order.status} className="mt-4 inline-flex rounded-full bg-secondary px-4 py-1.5 font-medium">
          {ORDER_STATUS_LABELS[order.status]}
        </FadeOnChange>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {ORDER_STATUS_HINTS[order.status]}
        </p>
        {order.status === "rejected" && order.reject_reason ? (
          <p className="mx-auto mt-3 max-w-md rounded-md bg-destructive/5 px-3 py-2 text-sm text-destructive">
            เหตุผล: {order.reject_reason}
          </p>
        ) : null}
        {awaitingPayment ? (
          <Button asChild className="mt-6 h-13 px-8 text-[17px]">
            <Link href={`/checkout/${order.id}`}>
              {order.status === "rejected" ? "แนบสลิปใหม่" : "ไปชำระเงิน"}
            </Link>
          </Button>
        ) : null}
        {/* แสดงทุกสถานะ: ปุ่มรับสินค้า + ให้คะแนน (หน้าต่างให้คะแนนต้องไม่หายตอนสถานะเปลี่ยน) */}
        <OrderFeedback orderId={order.id} orderNo={order.order_no} status={order.status} rating={rating} />
        {/* แสดงทุกสถานะ: ตัวนี้ทั้งฟังการเปลี่ยนแปลงสดและส่งเสียงเตือน */}
        <OrderLiveStatus orderId={order.id} orderNo={order.order_no} status={order.status} />
      </header>

      <section aria-labelledby="order-items-title" className="space-y-3">
        <h2 id="order-items-title" className="font-heading text-2xl font-extrabold">
          รายการที่สั่ง
        </h2>
        <OrderSummary order={order} items={items} totalLabel="ยอดรวม" />
      </section>

      <dl className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-[auto_1fr] sm:gap-x-4">
        <dt>สั่งเมื่อ</dt>
        <dd className="text-foreground">{formatThaiDateTime(order.created_at)}</dd>
        {order.paid_at ? (
          <>
            <dt>แนบสลิปเมื่อ</dt>
            <dd className="text-foreground">{formatThaiDateTime(order.paid_at)}</dd>
          </>
        ) : null}
      </dl>

      <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row">
        <Button asChild variant="outline" className="h-11 px-6 text-base">
          <Link href="/menu">สั่งเพิ่ม</Link>
        </Button>
      </div>
    </div>
  );
}
