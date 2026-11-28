"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { initialAdminFormState, type AdminFormState } from "@/lib/admin/form";

type AvailabilityToggleProps = {
  id: string;
  available: boolean;
  action: (prev: AdminFormState, formData: FormData) => Promise<AdminFormState>;
};

/** ปุ่ม "ปิดขาย" / "เปิดขาย" (หมดชั่วคราว) */
export function AvailabilityToggle({ id, available, action }: AvailabilityToggleProps) {
  const [state, formAction, pending] = useActionState(action, initialAdminFormState);

  return (
    <form action={formAction} className="flex flex-col items-start gap-1">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="available" value={available ? "false" : "true"} />
      <Button type="submit" variant="outline" className="h-10 px-4" disabled={pending}>
        {pending ? "กำลังบันทึก…" : available ? "ปิดขาย" : "เปิดขาย"}
      </Button>
      {state.status === "error" && state.message ? (
        <p role="alert" className="text-xs text-destructive">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
