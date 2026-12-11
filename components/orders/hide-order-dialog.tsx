"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";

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
import { hideMyOrder } from "@/lib/orders/actions";
import { initialOrderActionState, type OrderActionState } from "@/lib/orders/form";

/** ปุ่ม "ลบ" ออร์เดอร์ที่ยกเลิกแล้วออกจากรายการของลูกค้า (ต้องยืนยันก่อน) */
export function HideOrderDialog({ orderId, orderNo }: { orderId: string; orderNo: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (prev: OrderActionState, formData: FormData) => {
      const result = await hideMyOrder(prev, formData);
      if (result.status === "success") setOpen(false);
      return result;
    },
    initialOrderActionState,
  );

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={`ลบออร์เดอร์ ${orderNo} ออกจากรายการ`}
          className="shrink-0 px-3 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          ลบ
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>ลบออร์เดอร์ {orderNo} ออกจากรายการไหม?</AlertDialogTitle>
          <AlertDialogDescription>
            ออร์เดอร์นี้ยกเลิกแล้ว ลบแล้วจะไม่แสดงในหน้านี้อีก (ร้านยังเก็บประวัติไว้)
          </AlertDialogDescription>
        </AlertDialogHeader>
        {state.status === "error" && state.message ? (
          <FormMessage tone="error">{state.message}</FormMessage>
        ) : null}
        {/* ปุ่มส่งฟอร์มธรรมดา (ไม่ใช่ AlertDialogAction) เพื่อให้กล่องปิดหลังลบเสร็จเท่านั้น */}
        <form action={formAction}>
          <input type="hidden" name="order_id" value={orderId} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>ไม่ลบ</AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "กำลังลบ…" : "ลบออกจากรายการ"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
