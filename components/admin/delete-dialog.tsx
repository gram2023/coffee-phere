"use client";

import { useActionState, useState } from "react";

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
import { initialAdminFormState, type AdminFormState } from "@/lib/admin/form";

type DeleteDialogProps = {
  id: string;
  /** ชื่อรายการ แสดงในคำถามยืนยัน */
  name: string;
  action: (prev: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  /** คำอธิบายในกล่องยืนยัน */
  description?: string;
};

const DEFAULT_DESCRIPTION =
  "ลบแล้วกู้คืนไม่ได้ และรูปของรายการนี้จะถูกลบด้วย ถ้าแค่ของหมดชั่วคราว ให้กด “ปิดขาย” แทน";

/** ปุ่ม "ลบ" ที่ต้องยืนยันก่อน ลบแล้วกู้คืนไม่ได้ */
export function DeleteDialog({ id, name, action, description = DEFAULT_DESCRIPTION }: DeleteDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (prev: AdminFormState, formData: FormData) => {
      const result = await action(prev, formData);
      if (result.status === "success") setOpen(false);
      return result;
    },
    initialAdminFormState,
  );

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive" className="h-11 px-4">
          ลบ
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>ลบ “{name}” ไหม?</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {state.status === "error" && state.message ? (
          <FormMessage tone="error">{state.message}</FormMessage>
        ) : null}
        {/* ใช้ปุ่มส่งฟอร์มธรรมดา (ไม่ใช่ AlertDialogAction) เพื่อให้ปิดกล่องหลังลบเสร็จเท่านั้น */}
        <form action={formAction}>
          <input type="hidden" name="id" value={id} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>ยกเลิก</AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "กำลังลบ…" : "ลบถาวร"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
