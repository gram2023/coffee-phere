"use client";

import { useActionState, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { initialAdminFormState } from "@/lib/admin/form";
import { setUserRole } from "@/lib/admin/user-actions";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { AppRole } from "@/lib/supabase/database.types";

const ROLES = Object.keys(ROLE_LABELS) as AppRole[];

/** เลือกสิทธิ์ใหม่ของผู้ใช้ 1 คน แล้วกดบันทึก (ปุ่มกดได้เมื่อเลือกต่างจากเดิม) */
export function UserRoleForm({ userId, email, role }: { userId: string; email: string; role: AppRole }) {
  const selectId = useId();
  const [value, setValue] = useState<AppRole>(role);
  const [state, formAction, pending] = useActionState(setUserRole, initialAdminFormState);
  const changed = value !== role;

  return (
    <form action={formAction} className="space-y-1.5">
      <input type="hidden" name="id" value={userId} />
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={selectId} className="sr-only">
          สิทธิ์ของ {email}
        </label>
        <select
          id={selectId}
          name="role"
          value={value}
          onChange={(event) => setValue(event.target.value as AppRole)}
          className="h-12 rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {ROLES.map((option) => (
            <option key={option} value={option}>
              {ROLE_LABELS[option]}
            </option>
          ))}
        </select>
        <Button type="submit" variant={changed ? "default" : "outline"} className="h-11 px-4" disabled={pending || !changed}>
          {pending ? "กำลังบันทึก…" : "บันทึก"}
        </Button>
      </div>
      {changed && value === "admin" ? (
        <p className="text-xs text-muted-foreground">แอดมินแก้เมนู ราคา ข้อมูลร้าน และสิทธิ์ของทุกคนได้</p>
      ) : null}
      {state.status === "error" && state.message ? (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message && !changed ? (
        <p role="status" className="text-sm text-shutter">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
