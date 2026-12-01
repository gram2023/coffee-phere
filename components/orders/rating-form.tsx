"use client";

import { startTransition, useActionState, useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { TextareaField } from "@/components/admin/form-fields";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { submitRating } from "@/lib/orders/actions";
import { initialOrderActionState, type OrderActionState } from "@/lib/orders/form";

const SCORES = Array.from({ length: 11 }, (_, score) => score);

/** คำอธิบายสั้น ๆ ของคะแนนที่เลือก ให้ลูกค้ารู้ว่ากำลังให้ระดับไหน */
function scoreMeaning(score: number): string {
  if (score >= 9) return "พอใจมาก";
  if (score >= 7) return "พอใจ";
  if (score >= 5) return "เฉย ๆ";
  if (score >= 3) return "ไม่ค่อยพอใจ";
  return "ไม่พอใจ";
}

type RatingFormProps = {
  orderId: string;
  /** ส่งคะแนนสำเร็จ */
  onRated?: () => void;
};

/** ให้คะแนน 0–10 (ปุ่มตัวเลข 11 ปุ่ม) และความคิดเห็น */
export function RatingForm({ orderId, onRated }: RatingFormProps) {
  const router = useRouter();
  const id = useId();
  const [score, setScore] = useState<number | null>(null);
  const [state, formAction, pending] = useActionState(
    async (prev: OrderActionState, formData: FormData) => {
      const result = await submitRating(prev, formData);
      if (result.status === "success") {
        onRated?.();
        router.refresh();
      }
      return result;
    },
    initialOrderActionState,
  );

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    // ส่งเองแทน action={...} เพื่อไม่ให้ React ล้างความคิดเห็นที่พิมพ์ไว้เมื่อส่งไม่สำเร็จ
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 text-left">
      <input type="hidden" name="order_id" value={orderId} />

      <fieldset>
        <legend className="text-sm font-semibold">พอใจกับออร์เดอร์นี้แค่ไหน</legend>
        <div className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-11">
          {SCORES.map((value) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-center justify-center rounded-md border border-input bg-background text-lg font-semibold tabular-nums transition-colors hover:bg-secondary has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name="score"
                value={value}
                checked={score === value}
                onChange={() => setScore(value)}
                className="sr-only"
              />
              {value}
            </label>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>0 ไม่พอใจเลย</span>
          <span>10 พอใจมากที่สุด</span>
        </div>
        <p aria-live="polite" className="mt-2 min-h-5 text-sm font-medium">
          {score !== null ? `${score} คะแนน: ${scoreMeaning(score)}` : null}
        </p>
      </fieldset>

      <TextareaField
        id={`${id}-comment`}
        name="comment"
        label="อยากบอกอะไรร้านไหม (ไม่บังคับ)"
        maxLength={500}
        rows={3}
        placeholder="เช่น หวานกำลังดี ส่งไว"
      />

      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}

      <Button type="submit" className="h-13 w-full text-[17px]" disabled={pending || score === null}>
        {pending ? "กำลังส่ง…" : "ส่งคะแนน"}
      </Button>
    </form>
  );
}
