"use client";

import { useId, useState } from "react";
import Link from "next/link";

import { CheckboxField, TextareaField } from "@/components/admin/form-fields";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { saveMenuItem } from "@/lib/admin/menu-actions";
import type { MenuItemRow } from "@/lib/supabase/database.types";

type MenuItemFormProps = {
  /** null = เพิ่มเมนูใหม่ */
  item: MenuItemRow | null;
  /** หมวดที่มีอยู่แล้ว ใช้เป็นตัวเลือกแนะนำ */
  categories: string[];
  imageUrl: string | null;
};

export function MenuItemForm({ item, categories, imageUrl }: MenuItemFormProps) {
  const { state, pending, formRef, onSubmit, errors } = useAdminForm(saveMenuItem);
  const [uploading, setUploading] = useState(false);
  const categoryListId = useId();

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="page-shell max-w-2xl space-y-6 pb-16">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}

      <ImageUploadField
        bucket="menu"
        name="image_path"
        label="รูปเมนู (ไม่บังคับ)"
        initialPath={item?.image_path ?? null}
        initialUrl={imageUrl}
        error={errors.image}
        onUploadingChange={setUploading}
      />

      <FormField
        id="menu-name"
        name="name"
        label="ชื่อเมนู"
        maxLength={80}
        defaultValue={item?.name}
        error={errors.name}
      />

      <TextareaField
        id="menu-description"
        name="description"
        label="รายละเอียด (ไม่บังคับ)"
        maxLength={300}
        defaultValue={item?.description ?? ""}
        hint="เช่น วัตถุดิบหรือรสชาติเด่น ไม่เกิน 300 ตัวอักษร"
        error={errors.description}
      />

      <div>
        <FormField
          id="menu-category"
          name="category"
          label="หมวด"
          list={categoryListId}
          maxLength={40}
          defaultValue={item?.category ?? categories[0] ?? "กาแฟ"}
          hint="เลือกจากหมวดที่มีอยู่ หรือพิมพ์หมวดใหม่ได้เลย"
          error={errors.category}
        />
        <datalist id={categoryListId}>
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">ราคา (บาท)</legend>
        <p className="text-xs leading-relaxed text-muted-foreground">
          เว้นว่างแบบที่ไม่มีขาย ต้องมีราคาอย่างน้อย 1 แบบ
        </p>
        <div className="grid grid-cols-3 gap-3">
          <FormField
            id="menu-price-hot"
            name="price_hot"
            label="ร้อน"
            inputMode="numeric"
            defaultValue={item?.price_hot ?? ""}
            error={errors.price_hot}
          />
          <FormField
            id="menu-price-iced"
            name="price_iced"
            label="เย็น"
            inputMode="numeric"
            defaultValue={item?.price_iced ?? ""}
            error={errors.price_iced}
          />
          <FormField
            id="menu-price-frappe"
            name="price_frappe"
            label="ปั่น"
            inputMode="numeric"
            defaultValue={item?.price_frappe ?? ""}
            error={errors.price_frappe}
          />
        </div>
      </fieldset>

      <div className="space-y-4">
        <CheckboxField
          id="menu-sweetness"
          name="sweetness_enabled"
          label="ให้ลูกค้าเลือกระดับความหวาน"
          hint="ปิดไว้สำหรับเมนูที่ไม่ใส่น้ำตาล เช่น เอสเปรสโซ่"
          defaultChecked={item?.sweetness_enabled ?? true}
        />
        <CheckboxField
          id="menu-available"
          name="is_available"
          label="เปิดขาย"
          hint="ถ้าของหมดชั่วคราว ให้เอาเครื่องหมายออก ลูกค้าจะเห็นว่า “หมดชั่วคราว”"
          defaultChecked={item?.is_available ?? true}
        />
      </div>

      <FormField
        id="menu-sort"
        name="sort_order"
        label="ลำดับการแสดง"
        inputMode="numeric"
        className="max-w-32"
        defaultValue={item?.sort_order ?? 0}
        hint="เลขน้อยแสดงก่อน และหมวดจะเรียงตามเมนูแรกของหมวด"
        error={errors.sort_order}
      />

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="h-11 px-5 text-base">
          <Link href="/admin/menu">ยกเลิก</Link>
        </Button>
        <Button type="submit" className="h-11 px-6 text-base" disabled={pending || uploading}>
          {pending ? "กำลังบันทึก…" : item ? "บันทึกการแก้ไข" : "เพิ่มเมนู"}
        </Button>
      </div>
    </form>
  );
}
