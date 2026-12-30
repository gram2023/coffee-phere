"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";

import { FormMessage } from "@/components/auth/form-message";
import { RatingForm } from "@/components/orders/rating-form";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { confirmOrderReceived } from "@/lib/orders/actions";
import { initialOrderActionState, type OrderActionState } from "@/lib/orders/form";
import type { OrderStatus, RatingRow } from "@/lib/supabase/database.types";

type OrderFeedbackProps = {
  orderId: string;
  orderNo: string;
  status: OrderStatus;
  rating: Pick<RatingRow, "score" | "comment"> | null;
};

/**
 * ท้ายออร์เดอร์: ปุ่ม "รับสินค้าแล้ว" → เด้งหน้าต่างให้คะแนน
 * ถ้าพนักงานปิดออร์เดอร์เองหรือกดปิดหน้าต่างไปก่อน จะมีกล่องให้คะแนนในหน้าแทน
 * ต้องแสดงทุกสถานะ (หน้าต่างให้คะแนนจะได้ไม่หายตอนสถานะเปลี่ยนเป็น "ได้รับสินค้าแล้ว")
 */
export function OrderFeedback({ orderId, orderNo, status, rating }: OrderFeedbackProps) {
  const router = useRouter();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [justRated, setJustRated] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (prev: OrderActionState, formData: FormData) => {
      const result = await confirmOrderReceived(prev, formData);
      if (result.status === "success") {
        setSheetOpen(true);
        router.refresh();
      }
      return result;
    },
    initialOrderActionState,
  );

  const canConfirm = status === "ready" || status === "delivering";
  const needsRating = status === "completed" && !rating && !justRated;

  function handleRated() {
    setJustRated(true);
    setSheetOpen(false);
  }

  return (
    <>
      {canConfirm ? (
        <form action={formAction} className="mt-6 space-y-2">
          <input type="hidden" name="order_id" value={orderId} />
          {state.status === "error" && state.message ? (
            <FormMessage tone="error">{state.message}</FormMessage>
          ) : null}
          <Button type="submit" className="h-13 px-8 text-[17px]" disabled={pending}>
            {pending ? "กำลังบันทึก…" : "รับสินค้าแล้ว"}
          </Button>
          <p className="text-xs text-muted-foreground">กดเมื่อได้รับของครบแล้ว</p>
        </form>
      ) : null}

      {needsRating && !sheetOpen ? (
        <section aria-labelledby={`rate-${orderId}`} className="mt-6 border-t pt-6">
          <h2 id={`rate-${orderId}`} className="font-heading text-2xl font-extrabold">
            ให้คะแนนออร์เดอร์นี้
          </h2>
          <p className="mt-1 mb-5 text-sm text-muted-foreground">ร้านอ่านทุกความเห็น เพื่อทำให้แก้วต่อไปดีขึ้น</p>
          <RatingForm orderId={orderId} onRated={handleRated} />
        </section>
      ) : null}

      {rating || justRated ? (
        <div className="mt-6 space-y-1 border-t pt-6">
          {rating ? (
            <p className="flex items-center justify-center gap-2 font-medium">
              <Star className="size-5 fill-star text-star" aria-hidden="true" />
              คุณให้คะแนน {rating.score}/10
            </p>
          ) : null}
          {rating?.comment ? (
            <p className="mx-auto max-w-md text-sm text-muted-foreground">“{rating.comment}”</p>
          ) : null}
          <p className="text-sm text-muted-foreground">ขอบคุณที่ให้คะแนนนะ</p>
        </div>
      ) : null}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl">
          <SheetHeader>
            <SheetTitle className="font-heading text-2xl font-extrabold">ได้รับ {orderNo} แล้ว</SheetTitle>
            <SheetDescription>ให้คะแนนร้านหน่อยนะ ใช้เวลาไม่ถึงนาที</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-6">
            <RatingForm orderId={orderId} onRated={handleRated} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
