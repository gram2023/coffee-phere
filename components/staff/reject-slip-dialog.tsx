"use client";

import { useActionState, useId, useState } from "react";

import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { OptionGroup } from "@/components/catalog/option-group";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { initialOrderActionState, type OrderActionState } from "@/lib/orders/form";
import { setOrderStatus } from "@/lib/orders/staff-actions";
import { MAX_REJECT_REASON, REJECT_REASONS } from "@/lib/orders/staff-flow";

const OTHER = "อื่น ๆ (พิมพ์เอง)";
const CHOICES = [...REJECT_REASONS, OTHER].map((reason) => ({ value: reason, label: reason }));

/** ปฏิเสธสลิปพร้อมเหตุผล ลูกค้าจะเห็นเหตุผลและแนบสลิปใหม่หรือยกเลิกเองได้ */
export function RejectSlipDialog({ orderId, orderNo }: { orderId: string; orderNo: string }) {
  const reasonId = useId();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<string>(REJECT_REASONS[0]);
  const [state, formAction, pending] = useActionState(
    async (prev: OrderActionState, formData: FormData) => {
      const result = await setOrderStatus(prev, formData);
      if (result.status === "success") setOpen(false);
      return result;
    },
    initialOrderActionState,
  );
  const isOther = choice === OTHER;

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" className="h-11 w-full text-base text-destructive hover:text-destructive">
          ปฏิเสธสลิป
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>ปฏิเสธสลิปของ {orderNo}?</AlertDialogTitle>
          <AlertDialogDescription>
            ลูกค้าจะเห็นเหตุผลนี้ในหน้าออร์เดอร์ แล้วแนบสลิปใหม่หรือยกเลิกออร์เดอร์เองได้
          </AlertDialogDescription>
        </AlertDialogHeader>
        {state.status === "error" && state.message ? (
          <FormMessage tone="error">{state.message}</FormMessage>
        ) : null}
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="order_id" value={orderId} />
          <input type="hidden" name="next" value="rejected" />
          <OptionGroup
            legend="เหตุผล"
            name="reason_choice"
            options={CHOICES}
            value={choice}
            onChange={setChoice}
            className="grid-cols-1"
          />
          {isOther ? (
            <FormField
              id={reasonId}
              name="reason"
              label="ระบุเหตุผล"
              maxLength={MAX_REJECT_REASON}
              autoComplete="off"
              required
            />
          ) : (
            <input type="hidden" name="reason" value={choice} />
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>ไม่ปฏิเสธ</AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "กำลังบันทึก…" : "ปฏิเสธสลิป"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
