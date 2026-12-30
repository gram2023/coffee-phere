"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ReceiptText } from "lucide-react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { ACCEPTED_IMAGE_TYPES } from "@/lib/admin/image-upload";
import { submitPaymentSlip } from "@/lib/orders/actions";
import { initialOrderActionState, type OrderActionState } from "@/lib/orders/form";
import { uploadPaymentSlip } from "@/lib/orders/slip-upload";

type SlipUploadFormProps = {
  orderId: string;
  /** ใช้ตั้งชื่อโฟลเดอร์ของสลิป (RLS ตรวจว่าตรงกับคนที่ล็อกอิน) */
  userId: string;
};

/**
 * เลือกรูปสลิป → ดูตัวอย่าง → กดยืนยัน → ย่อและอัปโหลด → บันทึกว่าชำระแล้ว → ไปหน้าติดตามออร์เดอร์
 * อัปโหลดตอนกดยืนยันเท่านั้น (ถ้าเปลี่ยนรูปก่อนกด จะไม่มีไฟล์ค้างในที่เก็บ)
 */
export function SlipUploadForm({ orderId, userId }: SlipUploadFormProps) {
  const router = useRouter();
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const fileInput = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [state, formAction, pending] = useActionState(
    async (_prev: OrderActionState, formData: FormData): Promise<OrderActionState> => {
      const file = formData.get("slip");
      if (!(file instanceof File) || file.size === 0) {
        return { status: "error", message: "กรุณาเลือกรูปสลิปก่อนกดยืนยัน" };
      }

      let slipPath: string;
      try {
        slipPath = await uploadPaymentSlip(userId, orderId, file);
      } catch (uploadFailure) {
        return {
          status: "error",
          message: uploadFailure instanceof Error ? uploadFailure.message : "อัปโหลดสลิปไม่สำเร็จ",
        };
      }

      const result = await submitPaymentSlip(orderId, slipPath);
      // replace: กดย้อนกลับแล้วจะไม่กลับมาหน้าจ่ายเงินซ้ำ
      if (result.status === "success") router.replace(`/orders/${orderId}`);
      return result;
    },
    initialOrderActionState,
  );

  // คืนหน่วยความจำของรูปตัวอย่างที่สร้างจากไฟล์ในเครื่อง
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    // ส่งเองแทน action={...} เพื่อไม่ให้ React ล้างรูปที่เลือกไว้เมื่อส่งไม่สำเร็จ
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-labelledby={`${inputId}-title`}>
      <h2 id={`${inputId}-title`} className="font-heading text-2xl font-extrabold">
        2. แนบสลิปการโอน
      </h2>

      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}

      {previewUrl ? (
        <div className="relative h-80 w-full overflow-hidden rounded-lg border bg-secondary">
          <Image src={previewUrl} alt="ตัวอย่างสลิปที่เลือก" fill sizes="(min-width: 672px) 640px, 100vw" unoptimized className="object-contain" />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          aria-describedby={hintId}
          className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed bg-card px-6 py-10 text-center outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ReceiptText className="size-8 text-muted-foreground" aria-hidden="true" />
          <span className="font-medium">แตะเพื่อเลือกรูปสลิป</span>
          <span className="text-sm text-muted-foreground">รูปภาพหน้าจอจากแอปธนาคาร</span>
        </button>
      )}

      <input
        ref={fileInput}
        id={inputId}
        name="slip"
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.target.files?.[0];
          setPreviewUrl(file ? URL.createObjectURL(file) : null);
        }}
      />

      <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
        ไฟล์ JPG, PNG หรือ WebP ร้านจะตรวจยอดเงินและเวลาโอนก่อนเริ่มทำออร์เดอร์
      </p>

      <div className="flex flex-col gap-3 sm:flex-row-reverse">
        <Button type="submit" className="h-13 flex-1 text-[17px]" disabled={pending || !previewUrl}>
          {pending ? "กำลังส่งสลิป…" : "ยืนยันการชำระเงิน"}
        </Button>
        {previewUrl ? (
          <Button
            type="button"
            variant="outline"
            className="h-13 text-[17px] sm:px-6"
            disabled={pending}
            onClick={() => fileInput.current?.click()}
          >
            เปลี่ยนรูป
          </Button>
        ) : null}
      </div>
      {pending ? (
        <p role="status" className="text-sm text-muted-foreground">
          กำลังย่อและอัปโหลดสลิป อย่าเพิ่งปิดหน้านี้…
        </p>
      ) : null}
    </form>
  );
}
