"use client";

import { CheckboxField } from "@/components/admin/form-fields";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { saveShopSettings } from "@/lib/admin/home-actions";
import type { ShopSettingsRow } from "@/lib/supabase/database.types";

/** ตั้งค่าพร้อมเพย์ของร้าน และการจัดส่ง */
export function PaymentSettingsForm({ settings }: { settings: ShopSettingsRow }) {
  const { state, pending, formRef, onSubmit, errors } = useAdminForm(saveShopSettings);

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="page-shell max-w-2xl space-y-8 pb-16">
      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}

      <fieldset className="space-y-4">
        <legend className="font-heading text-xl font-extrabold">พร้อมเพย์</legend>
        <FormField
          id="settings-promptpay"
          name="promptpay_id"
          label="เบอร์พร้อมเพย์ของร้าน"
          inputMode="numeric"
          autoComplete="off"
          maxLength={20}
          defaultValue={settings.promptpay_id ?? ""}
          hint="แนะนำให้ใช้เบอร์มือถือ ไม่ควรใช้เลขบัตรประชาชน เพราะลูกค้าที่ล็อกอินจะเห็นเลขนี้ในหน้าชำระเงิน ถ้ายังว่าง ลูกค้าจะสั่งซื้อไม่ได้"
          error={errors.promptpay_id}
        />
      </fieldset>

      <fieldset className="space-y-4 border-t pt-6">
        <legend className="float-left mb-1 w-full font-heading text-xl font-extrabold">การจัดส่ง</legend>
        <div className="clear-both space-y-4">
          <CheckboxField
            id="settings-delivery"
            name="delivery_enabled"
            label="เปิดบริการจัดส่ง"
            hint="ปิดไว้ถ้าวันนี้ไม่มีคนส่ง ลูกค้าจะเลือกได้แค่รับที่ร้าน"
            defaultChecked={settings.delivery_enabled}
          />
          <FormField
            id="settings-fee"
            name="delivery_fee"
            label="ค่าส่ง (บาท ต่อออร์เดอร์)"
            inputMode="numeric"
            className="max-w-32"
            defaultValue={settings.delivery_fee}
            hint="ใส่ 0 ถ้าส่งฟรี"
            error={errors.delivery_fee}
          />
        </div>
      </fieldset>

      <div className="space-y-3 border-t pt-6">
        {state.status === "success" && state.message ? (
          <FormMessage tone="success">{state.message}</FormMessage>
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" className="h-11 px-6 text-base" disabled={pending}>
            {pending ? "กำลังบันทึก…" : "บันทึกการตั้งค่า"}
          </Button>
        </div>
      </div>
    </form>
  );
}
