"use client";

import { useState } from "react";

import { ImageUploadField } from "@/components/admin/image-upload-field";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import type { AdminFormState } from "@/lib/admin/form";
import { addGalleryImage, updateGalleryImage } from "@/lib/admin/home-actions";

/** ฟอร์มเพิ่มรูปบรรยากาศ เพิ่มสำเร็จแล้วล้างฟอร์มให้พร้อมเพิ่มรูปถัดไป */
export function GalleryAddForm() {
  // เปลี่ยน key = เริ่มฟอร์มใหม่ (รูปที่เพิ่งบันทึกจะไม่ถูกมองว่า "ยังไม่บันทึก")
  const [formKey, setFormKey] = useState(0);
  const [uploading, setUploading] = useState(false);
  const { state, pending, formRef, onSubmit, errors } = useAdminForm(
    async (prev: AdminFormState, formData: FormData) => {
      const result = await addGalleryImage(prev, formData);
      if (result.status === "success") setFormKey((key) => key + 1);
      return result;
    },
  );

  return (
    <section aria-labelledby="gallery-add-title" className="rounded-2xl border bg-card p-4 sm:p-6">
      <h2 id="gallery-add-title" className="font-heading text-xl font-extrabold">
        เพิ่มรูป
      </h2>
      <form key={formKey} ref={formRef} noValidate onSubmit={onSubmit} className="mt-4 space-y-5">
        {state.status === "error" && state.message ? (
          <FormMessage tone="error">{state.message}</FormMessage>
        ) : null}
        {state.status === "success" && state.message ? (
          <FormMessage tone="success">{state.message}</FormMessage>
        ) : null}
        <ImageUploadField
          bucket="gallery"
          name="image_path"
          label="รูปบรรยากาศ"
          initialPath={null}
          initialUrl={null}
          error={errors.image}
          onUploadingChange={setUploading}
        />
        <FormField
          id="gallery-new-caption"
          name="caption"
          label="คำบรรยายรูป"
          maxLength={120}
          placeholder="เช่น มุมริมหน้าต่าง แดดเช้าส่องถึงโต๊ะ"
          error={errors.caption}
        />
        <FormField
          id="gallery-new-sort"
          name="sort_order"
          label="ลำดับ"
          inputMode="numeric"
          className="max-w-32"
          defaultValue={0}
          hint="เลขน้อยแสดงก่อน รูปแรกจะเป็นรูปใหญ่ในหน้าแรก"
          error={errors.sort_order}
        />
        <div className="flex justify-end">
          <Button type="submit" className="h-11 px-6 text-base" disabled={pending || uploading}>
            {pending ? "กำลังเพิ่ม…" : "เพิ่มรูป"}
          </Button>
        </div>
      </form>
    </section>
  );
}

type GalleryItemFormProps = {
  id: string;
  caption: string;
  sortOrder: number;
};

/** แก้คำบรรยายและลำดับของรูปที่มีอยู่ */
export function GalleryItemForm({ id, caption, sortOrder }: GalleryItemFormProps) {
  const { state, pending, formRef, onSubmit, errors } = useAdminForm(updateGalleryImage);

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="min-w-0 flex-1 space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
        <FormField
          id={`gallery-caption-${id}`}
          name="caption"
          label="คำบรรยาย"
          maxLength={120}
          defaultValue={caption}
          error={errors.caption}
        />
        <FormField
          id={`gallery-sort-${id}`}
          name="sort_order"
          label="ลำดับ"
          inputMode="numeric"
          defaultValue={sortOrder}
          error={errors.sort_order}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="outline" className="h-11 px-4" disabled={pending}>
          {pending ? "กำลังบันทึก…" : "บันทึก"}
        </Button>
        {state.status === "success" ? (
          <span role="status" className="text-sm text-shutter">
            บันทึกแล้ว
          </span>
        ) : null}
        {state.status === "error" && state.message && !state.fieldErrors ? (
          <span role="alert" className="text-sm text-destructive">
            {state.message}
          </span>
        ) : null}
      </div>
    </form>
  );
}
