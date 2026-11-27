"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { updatePassword } from "@/lib/auth/actions";
import { initialAuthFormState, PASSWORD_MIN_LENGTH } from "@/lib/auth/form";

/** ขั้นที่ 2 ของลืมรหัสผ่าน: ตั้งรหัสใหม่ (หรือใช้เปลี่ยนรหัสตอนล็อกอินอยู่) */
export function UpdatePasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, initialAuthFormState);

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <FormMessage tone="success">{state.message}</FormMessage>
        <Button asChild className="h-11 w-full text-base">
          <Link href="/">ไปหน้าแรก</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="space-y-4">
      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}
      <FormField
        id="new-password"
        name="password"
        type="password"
        label="รหัสผ่านใหม่"
        autoComplete="new-password"
        hint={`อย่างน้อย ${PASSWORD_MIN_LENGTH} ตัวอักษร`}
        error={state.fieldErrors?.password}
      />
      <FormField
        id="new-password-confirm"
        name="confirmPassword"
        type="password"
        label="ยืนยันรหัสผ่านใหม่"
        autoComplete="new-password"
        error={state.fieldErrors?.confirmPassword}
      />
      <Button type="submit" disabled={pending} className="h-11 w-full text-base">
        {pending ? "กำลังบันทึก…" : "บันทึกรหัสผ่านใหม่"}
      </Button>
    </form>
  );
}
