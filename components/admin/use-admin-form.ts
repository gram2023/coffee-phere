"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";

import { initialAdminFormState, type AdminFormState } from "@/lib/admin/form";

type AdminAction = (prev: AdminFormState, formData: FormData) => Promise<AdminFormState>;

/**
 * ตัวช่วยฟอร์มหลังร้าน
 * - ส่งฟอร์มผ่าน onSubmit (ไม่ใช้ <form action>) เพื่อไม่ให้ React ล้างค่าที่กรอกไว้เมื่อมี error
 * - มี error แล้วเลื่อนเคอร์เซอร์ไปช่องแรกที่ผิด (หรือกล่องข้อความด้านบน)
 */
export function useAdminForm(action: AdminAction) {
  const [state, formAction, pending] = useActionState(action, initialAdminFormState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status !== "error") return;
    const form = formRef.current;
    if (!form) return;
    const firstInvalid = form.querySelector<HTMLElement>("[aria-invalid='true']");
    if (firstInvalid) {
      firstInvalid.focus();
    } else {
      form.querySelector<HTMLElement>("[role='alert']")?.scrollIntoView({ block: "center" });
    }
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return { state, pending, formRef, onSubmit, errors: state.fieldErrors ?? {} };
}
