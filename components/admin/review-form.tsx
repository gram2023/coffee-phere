"use client";

import Link from "next/link";

import { CheckboxField, SelectField, TextareaField } from "@/components/admin/form-fields";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { saveReview } from "@/lib/admin/home-actions";
import type { ShopReviewRow } from "@/lib/supabase/database.types";

const STAR_OPTIONS = [5, 4, 3, 2, 1].map((stars) => ({ value: String(stars), label: `${stars} ดาว` }));

/** ฟอร์มเพิ่ม/แก้รีวิว (review = null คือเพิ่มใหม่) */
export function ReviewForm({ review }: { review: ShopReviewRow | null }) {
  const { state, pending, formRef, onSubmit, errors } = useAdminForm(saveReview);

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="page-shell max-w-2xl space-y-6 pb-16">
      {review ? <input type="hidden" name="id" value={review.id} /> : null}
      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}

      <FormField
        id="review-name"
        name="reviewer_name"
        label="ชื่อผู้รีวิว"
        maxLength={60}
        defaultValue={review?.reviewer_name}
        hint="แนะนำให้ใช้ชื่อย่อ เช่น “ณัฐธิดา ส.” เพื่อความเป็นส่วนตัวของลูกค้า"
        error={errors.reviewer_name}
      />
      <TextareaField
        id="review-content"
        name="content"
        label="ข้อความรีวิว"
        maxLength={500}
        rows={4}
        defaultValue={review?.content}
        error={errors.content}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <SelectField
          id="review-stars"
          name="stars"
          label="คะแนน"
          options={STAR_OPTIONS}
          defaultValue={String(review?.stars ?? 5)}
          error={errors.stars}
        />
        <FormField
          id="review-date"
          name="visited_on"
          label="วันที่มาร้าน (ไม่บังคับ)"
          type="date"
          defaultValue={review?.visited_on ?? ""}
          error={errors.visited_on}
        />
      </div>
      <CheckboxField
        id="review-visible"
        name="is_visible"
        label="แสดงในหน้าแรก"
        defaultChecked={review?.is_visible ?? true}
      />
      <FormField
        id="review-sort"
        name="sort_order"
        label="ลำดับการแสดง"
        inputMode="numeric"
        className="max-w-32"
        defaultValue={review?.sort_order ?? 0}
        hint="เลขน้อยแสดงก่อน"
        error={errors.sort_order}
      />

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="h-11 px-5 text-base">
          <Link href="/admin/home/reviews">ยกเลิก</Link>
        </Button>
        <Button type="submit" className="h-11 px-6 text-base" disabled={pending}>
          {pending ? "กำลังบันทึก…" : review ? "บันทึกการแก้ไข" : "เพิ่มรีวิว"}
        </Button>
      </div>
    </form>
  );
}
