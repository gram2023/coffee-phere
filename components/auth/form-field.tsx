import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FormFieldProps = Omit<ComponentProps<typeof Input>, "id"> & {
  id: string;
  label: string;
  /** คำอธิบายใต้ช่อง เช่น เงื่อนไขรหัสผ่าน */
  hint?: string;
  error?: string;
};

/** ช่องกรอก + ป้ายชื่อ + ข้อความช่วย/ข้อความ error ที่โปรแกรมอ่านหน้าจออ่านได้ */
export function FormField({ id, label, hint, error, className, ...inputProps }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        // h-11 = กดง่ายบนมือถือ, text-base = iPhone ไม่ซูมหน้าตอนแตะช่อง
        className={cn("h-12 bg-background px-3 text-base md:text-base", className)}
        {...inputProps}
      />
      {hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
