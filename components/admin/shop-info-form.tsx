"use client";

import { useState, type ReactNode } from "react";

import { SelectField, TextareaField } from "@/components/admin/form-fields";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { useAdminForm } from "@/components/admin/use-admin-form";
import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { saveShopInfo } from "@/lib/admin/home-actions";
import { HIGHLIGHT_ICON_OPTIONS, HIGHLIGHT_ROWS, OPEN_HOURS_ROWS } from "@/lib/admin/home-limits";
import type { ShopInfo } from "@/lib/shop-data";

type ShopInfoFormProps = {
  shop: ShopInfo;
  /** path ของรูปใหญ่ที่บันทึกไว้ (null = ใช้ภาพวาด) */
  heroImagePath: string | null;
  logoImagePath: string | null;
  heroBackgroundPath: string | null;
};

const ICON_OPTIONS = HIGHLIGHT_ICON_OPTIONS.map((option) => ({ ...option }));

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-5 border-t pt-6">
      <legend className="float-left mb-1 w-full font-heading text-xl font-extrabold">{title}</legend>
      <div className="clear-both space-y-5">{children}</div>
    </fieldset>
  );
}

export function ShopInfoForm({ shop, heroImagePath, logoImagePath, heroBackgroundPath }: ShopInfoFormProps) {
  const { state, pending, formRef, onSubmit, errors } = useAdminForm(saveShopInfo);
  // นับช่องรูปที่กำลังอัปโหลด (มีหลายช่อง ช่องหนึ่งเสร็จก่อนต้องยังห้ามบันทึก)
  const [uploads, setUploads] = useState(0);
  const trackUpload = (busy: boolean) => setUploads((count) => count + (busy ? 1 : -1));

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="page-shell max-w-2xl space-y-8 pb-16">
      {state.status === "error" && state.message ? (
        <FormMessage tone="error">{state.message}</FormMessage>
      ) : null}

      <Section title="ส่วนบนของหน้าแรก">
        <FormField id="shop-name" name="name" label="ชื่อร้าน" maxLength={80} defaultValue={shop.name} error={errors.name} />
        <FormField
          id="shop-tagline"
          name="tagline"
          label="สโลแกน (หัวข้อใหญ่)"
          maxLength={80}
          defaultValue={shop.tagline}
          hint="เว้นวรรคตรงที่ยอมให้ขึ้นบรรทัดใหม่บนมือถือ เช่น “กาแฟคั่วเอง จากเมืองแพร่”"
          error={errors.tagline}
        />
        <TextareaField
          id="shop-hero-text"
          name="hero_text"
          label="ข้อความใต้หัวข้อ"
          maxLength={300}
          defaultValue={shop.heroText}
          error={errors.hero_text}
        />
        {/* key: รูปในฐานข้อมูลเปลี่ยน (บันทึกแล้ว) → เริ่มช่องรูปใหม่ จะได้ไม่ลบรูปที่บันทึกไปแล้วทิ้ง */}
        <ImageUploadField
          key={heroImagePath ?? "no-hero-image"}
          bucket="gallery"
          name="hero_image_path"
          label="รูปร้าน (ไม่บังคับ แสดงในส่วน “เกี่ยวกับร้าน”)"
          initialPath={heroImagePath}
          initialUrl={shop.heroImageUrl}
          error={errors.hero_image}
          onUploadingChange={trackUpload}
        />
        <ImageUploadField
          key={heroBackgroundPath ?? "no-hero-background"}
          bucket="gallery"
          name="hero_background_path"
          label="รูปพื้นหลังส่วนบน (ไม่บังคับ คอมแสดงครึ่งขวา มือถือแสดงใต้ข้อความ)"
          initialPath={heroBackgroundPath}
          initialUrl={shop.heroBackgroundUrl}
          error={errors.hero_background}
          onUploadingChange={trackUpload}
        />
        <ImageUploadField
          key={logoImagePath ?? "no-logo"}
          bucket="gallery"
          name="logo_image_path"
          label="โลโก้ร้าน (ไม่บังคับ แนะนำ PNG พื้นใส ถ้าไม่มีจะใช้ไอคอนแก้วกาแฟ)"
          initialPath={logoImagePath}
          initialUrl={shop.logoUrl}
          error={errors.logo_image}
          onUploadingChange={trackUpload}
        />
      </Section>

      <Section title="แนะนำร้าน">
        <TextareaField
          id="shop-intro"
          name="intro"
          label="ข้อความแนะนำร้าน"
          maxLength={2000}
          rows={6}
          defaultValue={shop.intro.join("\n\n")}
          hint="เว้น 1 บรรทัดว่างเพื่อขึ้นย่อหน้าใหม่"
          error={errors.intro}
        />
        <div className="space-y-6">
          <p className="text-sm font-medium">จุดเด่นของร้าน (สูงสุด {HIGHLIGHT_ROWS} ข้อ เว้นว่างทั้งแถวถ้าไม่ใช้)</p>
          {Array.from({ length: HIGHLIGHT_ROWS }, (_, i) => {
            const highlight = shop.highlights[i];
            return (
              <div key={i} className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[10rem_1fr]">
                <SelectField
                  id={`highlight-icon-${i}`}
                  name={`highlight_icon_${i}`}
                  label={`ไอคอนข้อ ${i + 1}`}
                  options={ICON_OPTIONS}
                  defaultValue={highlight?.icon ?? "flame"}
                />
                <FormField
                  id={`highlight-title-${i}`}
                  name={`highlight_title_${i}`}
                  label="หัวข้อ"
                  maxLength={60}
                  defaultValue={highlight?.title ?? ""}
                  error={errors[`highlight_title_${i}`]}
                />
                <div className="sm:col-span-2">
                  <FormField
                    id={`highlight-description-${i}`}
                    name={`highlight_description_${i}`}
                    label="รายละเอียด"
                    maxLength={150}
                    defaultValue={highlight?.description ?? ""}
                    error={errors[`highlight_description_${i}`]}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="ติดต่อและเวลาเปิดปิด">
        <TextareaField
          id="shop-address"
          name="address"
          label="ที่อยู่"
          maxLength={300}
          rows={2}
          defaultValue={shop.address ?? ""}
          error={errors.address}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            id="shop-phone"
            name="phone"
            label="เบอร์โทร"
            inputMode="tel"
            maxLength={20}
            defaultValue={shop.phone ?? ""}
            error={errors.phone}
          />
          <FormField
            id="shop-line"
            name="line_id"
            label="LINE ID"
            maxLength={50}
            defaultValue={shop.lineId ?? ""}
            error={errors.line_id}
          />
        </div>
        <FormField
          id="shop-map"
          name="map_url"
          label="ลิงก์ Google Maps"
          inputMode="url"
          maxLength={500}
          defaultValue={shop.mapUrl ?? ""}
          hint="เปิดร้านใน Google Maps แล้วกด “แชร์” → “คัดลอกลิงก์” มาวาง"
          error={errors.map_url}
        />
        <div className="space-y-3">
          <p className="text-sm font-medium">เวลาเปิดปิด (เว้นว่างทั้งแถวถ้าไม่ใช้)</p>
          {Array.from({ length: OPEN_HOURS_ROWS }, (_, i) => {
            const row = shop.openHours[i];
            return (
              <div key={i} className="grid grid-cols-2 gap-3">
                <FormField
                  id={`hours-days-${i}`}
                  name={`hours_days_${i}`}
                  label={`วัน (แถว ${i + 1})`}
                  maxLength={40}
                  placeholder="จันทร์ – ศุกร์"
                  defaultValue={row?.days ?? ""}
                  error={errors[`hours_days_${i}`]}
                />
                <FormField
                  id={`hours-time-${i}`}
                  name={`hours_time_${i}`}
                  label="เวลา"
                  maxLength={40}
                  placeholder="07:00 – 18:00 น."
                  defaultValue={row?.time ?? ""}
                  error={errors[`hours_time_${i}`]}
                />
              </div>
            );
          })}
        </div>
      </Section>

      <div className="space-y-3 border-t pt-6">
        {state.status === "success" && state.message ? (
          <FormMessage tone="success">{state.message}</FormMessage>
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" className="h-11 px-6 text-base" disabled={pending || uploads > 0}>
            {pending ? "กำลังบันทึก…" : "บันทึกข้อมูลร้าน"}
          </Button>
        </div>
      </div>
    </form>
  );
}
