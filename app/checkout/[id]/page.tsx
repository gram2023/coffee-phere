import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FormMessage } from "@/components/auth/form-message";
import { ProtectedPage } from "@/components/auth/protected-page";
import { OrderSummary } from "@/components/orders/order-summary";
import { ORDER_STATUS_LABELS } from "@/lib/orders/form";
import { getMyOrder } from "@/lib/orders/queries";

export const metadata: Metadata = { title: "ชำระเงิน" };

export default function CheckoutPage({ params }: PageProps<"/checkout/[id]">) {
  return (
    <ProtectedPage returnTo="/orders">{() => <CheckoutContent params={params} />}</ProtectedPage>
  );
}

async function CheckoutContent({ params }: { params: PageProps<"/checkout/[id]">["params"] }) {
  const { id } = await params;
  const result = await getMyOrder(id);
  if (!result) notFound();
  const { order, items } = result;

  return (
    <div className="page-shell max-w-2xl space-y-6 pt-10 pb-16 md:pt-14">
      <div>
        <p className="text-sm text-muted-foreground">เลขออร์เดอร์</p>
        <h1 className="font-heading text-4xl font-semibold tabular-nums">{order.order_no}</h1>
        <p className="mt-1 font-medium">{ORDER_STATUS_LABELS[order.status]}</p>
      </div>

      {/* QR พร้อมเพย์และการแนบสลิปจะเพิ่มในขั้น 4.3 */}
      <FormMessage tone="info">
        สร้างออร์เดอร์เรียบร้อย ขั้นตอนสแกน QR พร้อมเพย์และแนบสลิปจะเปิดให้ใช้เร็ว ๆ นี้
      </FormMessage>

      <OrderSummary order={order} items={items} />
    </div>
  );
}
