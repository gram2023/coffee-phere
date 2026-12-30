import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { FormMessage } from "@/components/auth/form-message";
import { ProtectedPage } from "@/components/auth/protected-page";
import { CancelOrderDialog } from "@/components/orders/cancel-order-dialog";
import { OrderSummary } from "@/components/orders/order-summary";
import { PromptPayCard } from "@/components/orders/promptpay-card";
import { SlipUploadForm } from "@/components/orders/slip-upload-form";
import { isAwaitingPayment, ORDER_STATUS_LABELS } from "@/lib/orders/form";
import { promptPayQrDataUrl } from "@/lib/orders/payment-qr";
import { getMyOrder, getPromptPayId } from "@/lib/orders/queries";

export const metadata: Metadata = { title: "ชำระเงิน" };

export default function CheckoutPage({ params }: PageProps<"/checkout/[id]">) {
  return (
    <ProtectedPage returnTo="/orders">
      {(user) => <CheckoutContent params={params} userId={user.id} />}
    </ProtectedPage>
  );
}

async function CheckoutContent({
  params,
  userId,
}: {
  params: PageProps<"/checkout/[id]">["params"];
  userId: string;
}) {
  const { id } = await params;
  const result = await getMyOrder(id);
  if (!result) notFound();
  const { order, items } = result;

  // แนบสลิปแล้ว หรือยกเลิกแล้ว → ไม่ต้องจ่ายอีก ไปหน้าติดตามออร์เดอร์
  // (สลิปถูกปฏิเสธ = ยังอยู่หน้านี้ เพื่อแนบสลิปใหม่)
  if (!isAwaitingPayment(order.status)) redirect(`/orders/${order.id}`);

  const promptPayId = await getPromptPayId();
  const qrDataUrl = promptPayId ? await promptPayQrDataUrl(promptPayId, order.total) : null;

  return (
    <div className="page-shell max-w-2xl space-y-8 pt-10 pb-16 md:pt-14">
      <header>
        <p className="text-sm text-muted-foreground">เลขออร์เดอร์</p>
        <h1 className="font-heading text-4xl font-extrabold tabular-nums">{order.order_no}</h1>
        <p className="mt-1 font-medium">{ORDER_STATUS_LABELS[order.status]}</p>
      </header>

      {order.status === "rejected" ? (
        <FormMessage tone="error">
          ร้านปฏิเสธสลิปก่อนหน้า{order.reject_reason ? `เพราะ: ${order.reject_reason}` : ""}
          <br />
          ตรวจยอดเงินแล้วแนบสลิปใหม่ หรือติดต่อร้านถ้าโอนไปแล้วจริง
        </FormMessage>
      ) : null}

      {promptPayId && qrDataUrl ? (
        <>
          <PromptPayCard
            qrDataUrl={qrDataUrl}
            promptPayId={promptPayId}
            amount={order.total}
            orderNo={order.order_no}
          />
          <SlipUploadForm orderId={order.id} userId={userId} />
        </>
      ) : (
        <FormMessage tone="error">
          ร้านยังไม่ได้ตั้งเบอร์พร้อมเพย์ จึงยังจ่ายเงินออนไลน์ไม่ได้ กรุณาติดต่อร้าน หรือยกเลิกออร์เดอร์นี้
        </FormMessage>
      )}

      <section aria-labelledby="order-items-title" className="space-y-3">
        <h2 id="order-items-title" className="font-heading text-2xl font-extrabold">
          รายการที่สั่ง
        </h2>
        <OrderSummary order={order} items={items} />
      </section>

      <div className="flex flex-col items-center gap-1 border-t pt-6 text-center">
        <p className="text-sm text-muted-foreground">สั่งผิดหรือเปลี่ยนใจ? ยกเลิกได้ก่อนแนบสลิป</p>
        <CancelOrderDialog orderId={order.id} orderNo={order.order_no} />
      </div>
    </div>
  );
}
