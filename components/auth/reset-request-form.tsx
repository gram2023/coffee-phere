"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { requestPasswordReset } from "@/lib/auth/actions";
import { initialAuthFormState } from "@/lib/auth/form";

/** ขั้นที่ 1 ของลืมรหัสผ่าน: กรอกอีเมลเพื่อขอลิงก์ */
export function ResetRequestForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    initialAuthFormState,
  );

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <FormMessage tone="success">{state.message}</FormMessage>
        <Button asChild variant="outline" className="h-11 w-full text-base">
          <Link href="/login">กลับไปหน้าเข้าสู่ระบบ</Link>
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
        id="reset-email"
        name="email"
        type="email"
        label="อีเมลที่ใช้สมัคร"
        autoComplete="email"
        inputMode="email"
        placeholder="yourname@gmail.com"
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <Button type="submit" disabled={pending} className="h-11 w-full text-base">
        {pending ? "กำลังส่งลิงก์…" : "ส่งลิงก์ตั้งรหัสผ่านใหม่"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        นึกออกแล้ว?{" "}
        <Link
          href="/login"
          className="rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          เข้าสู่ระบบ
        </Link>
      </p>
    </form>
  );
}
