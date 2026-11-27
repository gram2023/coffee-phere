"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { signInWithPassword } from "@/lib/auth/actions";
import { initialAuthFormState } from "@/lib/auth/form";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(
    signInWithPassword,
    initialAuthFormState,
  );

  return (
    // noValidate: ให้เซิร์ฟเวอร์ตอบ error เป็นภาษาไทยแทนข้อความของเบราว์เซอร์
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}
      <FormField
        id="login-email"
        name="email"
        type="email"
        label="อีเมล"
        autoComplete="email"
        inputMode="email"
        placeholder="yourname@gmail.com"
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <FormField
        id="login-password"
        name="password"
        type="password"
        label="รหัสผ่าน"
        autoComplete="current-password"
        error={state.fieldErrors?.password}
      />
      <div className="flex justify-end">
        <Link
          href="/reset-password"
          className="rounded-sm text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          ลืมรหัสผ่าน?
        </Link>
      </div>
      <Button type="submit" disabled={pending} className="h-11 w-full text-base">
        {pending ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
      </Button>
    </form>
  );
}
