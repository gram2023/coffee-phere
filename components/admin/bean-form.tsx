"use client";

import { useState } from "react";
import Link from "next/link";

import { CheckboxField, SelectField, TextareaField } from "@/components/admin/form-fields";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { saveCoffeeBean } from "@/lib/admin/bean-actions";
import { BEAN_TYPE_LABELS, ROAST_LABELS } from "@/lib/catalog";
import type { CoffeeBeanRow } from "@/lib/supabase/database.types";

const BEAN_TYPE_OPTIONS = Object.entries(BEAN_TYPE_LABELS).map(([value, label]) => ({ value, label }));
const ROAST_OPTIONS = Object.entries(ROAST_LABELS).map(([value, label]) => ({ value, label }));

type BeanFormProps = {
  /** null = เพิ่มเมล็ดกาแฟใหม่ */
  bean: CoffeeBeanRow | null;
  imageUrl: string | null;
};

export function BeanForm({ bean, imageUrl }: BeanFormProps) {
  const { state, pending, formRef, onSubmit, errors } = useAdminForm(saveCoffeeBean);
  const [uploading, setUploading] = useState(false);

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="page-shell max-w-2xl space-y-6 pb-16">
      {bean ? <input type="hidden" name="id" value={bean.id} /> : null}
      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}

      <ImageUploadField
        bucket="beans"
        name="image_path"
        label="รูปถุงเมล็ด (ไม่บังคับ)"
        initialPath={bean?.image_path ?? null}
        initialUrl={imageUrl}
        error={errors.image}
        onUploadingChange={setUploading}
      />

      <FormField
        id="bean-name"
        name="name"
        label="ชื่อเมล็ดกาแฟ"
        maxLength={80}
        defaultValue={bean?.name}
        hint="เช่น ดอยช้าง คั่วกลาง"
        error={errors.name}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <SelectField
          id="bean-type"
          name="bean_type"
          label="ชนิดเมล็ด"
          placeholder="เลือกชนิดเมล็ด"
          options={BEAN_TYPE_OPTIONS}
          defaultValue={bean?.bean_type ?? ""}
          error={errors.bean_type}
        />
        <SelectField
          id="bean-roast"
          name="roast_level"
          label="ระดับการคั่ว"
          placeholder="เลือกระดับการคั่ว"
          options={ROAST_OPTIONS}
          defaultValue={bean?.roast_level ?? ""}
          error={errors.roast_level}
        />
      </div>

      <FormField
        id="bean-origin"
        name="origin"
        label="แหล่งปลูก"
        maxLength={120}
        defaultValue={bean?.origin}
        hint="เช่น ดอยช้าง จ.เชียงราย"
        error={errors.origin}
      />

      <FormField
        id="bean-notes"
        name="tasting_notes"
        label="กลิ่นรส (ไม่บังคับ)"
        maxLength={120}
        defaultValue={bean?.tasting_notes ?? ""}
        hint="เช่น คาราเมล ช็อกโกแลต ถั่วอบ"
        error={errors.tasting_notes}
      />

      <TextareaField
        id="bean-description"
        name="description"
        label="รายละเอียด (ไม่บังคับ)"
        maxLength={300}
        defaultValue={bean?.description ?? ""}
        error={errors.description}
      />

      <div className="grid gap-6 sm:grid-cols-3">
        <FormField
          id="bean-pack"
          name="pack_size_g"
          label="ขนาดบรรจุ (กรัม)"
          inputMode="numeric"
          defaultValue={bean?.pack_size_g ?? ""}
          error={errors.pack_size_g}
        />
        <FormField
          id="bean-price"
          name="price"
          label="ราคาต่อถุง (บาท)"
          inputMode="numeric"
          defaultValue={bean?.price ?? ""}
          error={errors.price}
        />
        <FormField
          id="bean-stock"
          name="stock"
          label="จำนวนในสต็อก (ถุง)"
          inputMode="numeric"
          defaultValue={bean?.stock ?? 0}
          hint="ใส่ 0 = หมด"
          error={errors.stock}
        />
      </div>

      <CheckboxField
        id="bean-available"
        name="is_available"
        label="เปิดขาย"
        hint="ถ้าไม่อยากขายชั่วคราว ให้เอาเครื่องหมายออก (หรือใส่สต็อกเป็น 0)"
        defaultChecked={bean?.is_available ?? true}
      />

      <FormField
        id="bean-sort"
        name="sort_order"
        label="ลำดับการแสดง"
        inputMode="numeric"
        className="max-w-32"
        defaultValue={bean?.sort_order ?? 0}
        hint="เลขน้อยแสดงก่อน"
        error={errors.sort_order}
      />

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="h-11 px-5 text-base">
          <Link href="/admin/beans">ยกเลิก</Link>
        </Button>
        <Button type="submit" className="h-11 px-6 text-base" disabled={pending || uploading}>
          {pending ? "กำลังบันทึก…" : bean ? "บันทึกการแก้ไข" : "เพิ่มเมล็ดกาแฟ"}
        </Button>
      </div>
    </form>
  );
}
