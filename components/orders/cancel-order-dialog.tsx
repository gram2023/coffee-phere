"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";

import { FormMessage } from "@/components/auth/form-message";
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
import { cancelMyOrder } from "@/lib/orders/actions";
import { initialOrderActionState, type OrderActionState } from "@/lib/orders/form";

/** ปุ่ม "ยกเลิกออร์เดอร์" ที่ต้องยืนยันก่อน (ใช้ได้เฉพาะตอนยังไม่แนบสลิป) */
export function CancelOrderDialog({ orderId, orderNo }: { orderId: string; orderNo: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (prev: OrderActionState, formData: FormData) => {
      const result = await cancelMyOrder(prev, formData);
      if (result.status === "success") router.replace(`/orders/${orderId}`);
      return result;
    },
    initialOrderActionState,
  );

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" className="h-11 px-4 text-destructive hover:text-destructive">
          ยกเลิกออร์เดอร์
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>ยกเลิกออร์เดอร์ {orderNo} ไหม?</AlertDialogTitle>
          <AlertDialogDescription>
            ถ้าโอนเงินไปแล้ว อย่ายกเลิก ให้แนบสลิปแทน ยกเลิกแล้วกู้คืนไม่ได้ ถ้ายังอยากได้สินค้าต้องสั่งใหม่
          </AlertDialogDescription>
        </AlertDialogHeader>
        {state.status === "error" && state.message ? (
          <FormMessage tone="error">{state.message}</FormMessage>
        ) : null}
        {/* ใช้ปุ่มส่งฟอร์มธรรมดา (ไม่ใช่ AlertDialogAction) เพื่อให้กล่องปิดหลังยกเลิกเสร็จเท่านั้น */}
        <form action={formAction}>
          <input type="hidden" name="order_id" value={orderId} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>ไม่ยกเลิก</AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "กำลังยกเลิก…" : "ยกเลิกออร์เดอร์"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
