import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProtectedPage } from "@/components/auth/protected-page";
import { OrderSummary } from "@/components/orders/order-summary";
import { Button } from "@/components/ui/button";
import { isAwaitingPayment, ORDER_STATUS_HINTS, ORDER_STATUS_LABELS } from "@/lib/orders/form";
import { getMyOrder } from "@/lib/orders/queries";

export const metadata: Metadata = { title: "ติดตามออร์เดอร์" };

/** สถานะที่ยังรอร้านทำอะไรต่อ (Phase 5 จะอัปเดตเองแบบ realtime ตอนนี้ต้องรีเฟรชหน้า) */
const IN_PROGRESS = new Set(["paid", "accepted", "preparing", "ready", "delivering"]);

function formatThaiDateTime(value: string): string {
  return new Date(value).toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  });
}

export default function OrderPage({ params }: PageProps<"/orders/[id]">) {
  return (
    <ProtectedPage returnTo="/orders">{() => <OrderContent params={params} />}</ProtectedPage>
  );
}

async function OrderContent({ params }: { params: PageProps<"/orders/[id]">["params"] }) {
  const { id } = await params;
  const result = await getMyOrder(id);
  if (!result) notFound();
  const { order, items } = result;
  const awaitingPayment = isAwaitingPayment(order.status);

  return (
    <div className="page-shell max-w-2xl space-y-8 pt-10 pb-16 md:pt-14">
      <header className="rounded-xl border bg-card px-5 py-8 text-center sm:px-8">
        <p className="text-sm text-muted-foreground">เลขออร์เดอร์</p>
        <h1 className="mt-1 font-heading text-5xl font-semibold tabular-nums sm:text-6xl">
          {order.order_no}
        </h1>
        <p className="mt-4 inline-flex rounded-full bg-secondary px-4 py-1.5 font-medium">
          {ORDER_STATUS_LABELS[order.status]}
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {ORDER_STATUS_HINTS[order.status]}
        </p>
        {order.status === "rejected" && order.reject_reason ? (
          <p className="mx-auto mt-3 max-w-md rounded-md bg-destructive/5 px-3 py-2 text-sm text-destructive">
            เหตุผล: {order.reject_reason}
          </p>
        ) : null}
        {IN_PROGRESS.has(order.status) ? (
          <p className="mt-2 text-xs text-muted-foreground">รีเฟรชหน้านี้เพื่อดูสถานะล่าสุด</p>
        ) : null}
        {awaitingPayment ? (
          <Button asChild className="mt-6 h-12 px-8 text-base">
            <Link href={`/checkout/${order.id}`}>
              {order.status === "rejected" ? "แนบสลิปใหม่" : "ไปชำระเงิน"}
            </Link>
          </Button>
        ) : null}
      </header>

      <section aria-labelledby="order-items-title" className="space-y-3">
        <h2 id="order-items-title" className="font-heading text-xl font-semibold">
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
