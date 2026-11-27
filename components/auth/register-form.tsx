"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { signUpWithEmail } from "@/lib/auth/actions";
import { initialAuthFormState, PASSWORD_MIN_LENGTH } from "@/lib/auth/form";

export function RegisterForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signUpWithEmail, initialAuthFormState);

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <FormMessage tone="success">{state.message}</FormMessage>
        <Button asChild variant="outline" className="h-11 w-full text-base">
          <Link href="/login">ไปหน้าเข้าสู่ระบบ</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}
      <FormField
        id="register-name"
        name="fullName"
        label="ชื่อ-นามสกุล"
        autoComplete="name"
        maxLength={100}
        defaultValue={state.values?.fullName}
        error={state.fieldErrors?.fullName}
      />
      <FormField
        id="register-email"
        name="email"
        type="email"
        label="อีเมล Gmail"
        autoComplete="email"
        inputMode="email"
        placeholder="yourname@gmail.com"
        hint="ใช้ได้เฉพาะอีเมล @gmail.com เราจะส่งลิงก์ยืนยันไปที่อีเมลนี้"
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <FormField
        id="register-password"
        name="password"
        type="password"
        label="ตั้งรหัสผ่าน"
        autoComplete="new-password"
        hint={`อย่างน้อย ${PASSWORD_MIN_LENGTH} ตัวอักษร`}
        error={state.fieldErrors?.password}
      />
      <FormField
        id="register-confirm"
        name="confirmPassword"
        type="password"
        label="ยืนยันรหัสผ่าน"
        autoComplete="new-password"
        error={state.fieldErrors?.confirmPassword}
      />
      <Button type="submit" disabled={pending} className="h-11 w-full text-base">
        {pending ? "กำลังสมัคร…" : "สมัครสมาชิก"}
      </Button>
    </form>
  );
}
