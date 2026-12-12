# รูปโลโก้ร้าน และรูปพื้นหลังส่วนบน Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** แอดมินอัปโหลดโลโก้และรูปบรรยากาศร้านได้
- โลโก้แทนวงกลมไอคอนในแถบเมนูและ footer
- รูปบรรยากาศร้านเป็นพื้นหลังไล่เฉดมืดเต็มส่วนบนของหน้าแรก โดยกรอบซุ้มยังอยู่

**Architecture:**
- เพิ่ม 2 คอลัมน์ใน `shop_info` แล้วส่งต่อเป็น `ShopInfo.logoUrl` และ `ShopInfo.heroBackgroundUrl` ผ่าน `shopInfoFromRow`
- ฟอร์มและการบันทึกใช้แบบเดียวกับรูปในกรอบซุ้ม (`hero_image_path`) ทุกอย่าง
- พื้นหลังใช้ `next/image` แบบ `fill` และมีชั้นไล่เฉดทับ ความมืดใต้ตัวหนังสือถูกตรวจโดย `check-theme`

**Tech Stack:** Next.js 16, Tailwind v4, Supabase (ไม่มี package ใหม่)

**Spec:** `docs/superpowers/specs/2026-12-12-logo-and-hero-background-design.md`

## Global Constraints

- **พื้นหลัง:** ความมืดใต้ตัวหนังสือ ≥ 85% ของ `--background` ฝั่งกรอบซุ้มราว 40%
  - จอใหญ่ไล่เฉดจากซ้ายไปขวา มือถือไล่เฉดจากบนลงล่าง
  - ไม่มีรูปพื้นหลัง = หน้าตาเหมือนเดิม
- **โลโก้:** สูง 40px กว้างไม่เกิน 160px `object-contain` ชื่อร้านยังแสดงข้าง ๆ ไม่มีโลโก้ = วงกลมไอคอนเดิม
- **รูปเก็บใน bucket `gallery`** และ migration ใหม่ `0007_logo_and_hero_background.sql` รันซ้ำได้
- **โลโก้ PNG พื้นใส** ต้องยังใสหลังอัปโหลด
- หลังแต่ละ Task ให้ `node scripts/check-theme.mjs`, `npm run lint`, `npm run build` ต้องผ่าน
- **ไม่ commit เอง**

## Review Focus

1. **รูปพื้นหลังสว่างมาก (ผนังขาว แดดจัด):** ตัวหนังสือส่วนบนยังผ่าน 4.5:1 ตามข้อตรวจใหม่ใน check-theme (Task 3)
2. **อัปโหลดหลายช่องพร้อมกัน:** ปุ่มบันทึกต้องกดไม่ได้จนทุกช่องอัปโหลดเสร็จ ใช้ตัวนับแทนค่า true/false ตัวเดียว (Task 1)
3. **เปลี่ยนหรือเอารูปออกแล้วบันทึก:** รูปเก่าถูกลบจาก storage เหมือนรูปในกรอบซุ้ม และไม่ลบรูปที่ยังใช้อยู่ (Task 1)
4. **โลโก้แนวนอนยาว หรือโลโก้จัตุรัส:** ต้องไม่ล้นแถบเมนูบนมือถือ 360px ปุ่มตะกร้าและ ☰ ต้องยังอยู่ (Task 2)
5. **ยังไม่ได้รัน 0007:** หน้าแอดมินบันทึกข้อมูลร้านจะ error เรื่องคอลัมน์ ต้องบอกเจ้าของร้านใน README และในข้อความส่งงาน (Task 3)

---

### Task 1: ฐานข้อมูล ชนิดข้อมูล การบันทึก และฟอร์มแอดมิน

**Files:**
- Create: `supabase/migrations/0007_logo_and_hero_background.sql`
- Modify: `lib/supabase/database.types.ts` (`ShopInfoRow`), `lib/shop-data.ts` (`ShopInfo`, `shopInfoFromRow`, `DEFAULT_SHOP_INFO`), `lib/admin/home-actions.ts` (`parseShopInfoForm`, `saveShopInfo`), `components/admin/shop-info-form.tsx`, `app/admin/home/page.tsx`
- Test: `.superpowers/sdd/<workspace>/logo-bg.test.mjs` (ชั่วคราว)

**Interfaces:**
- Produces:
  - คอลัมน์ `shop_info.logo_image_path text`, `shop_info.hero_background_path text`
  - `ShopInfo.logoUrl: string | null`, `ShopInfo.heroBackgroundUrl: string | null` (จาก `publicImageUrl("gallery", …)`)
  - ฟิลด์ฟอร์ม `logo_image_path`, `hero_background_path` (error key `logo_image`, `hero_background`)
  - `ShopInfoForm` props เพิ่ม `logoImagePath: string | null`, `heroBackgroundPath: string | null`

- [ ] **Step 1: เทสต์ (RED)** ตรวจข้อความในไฟล์:
  - migration มี `add column if not exists logo_image_path text` และ `add column if not exists hero_background_path text`
  - มี check ความยาว ≤ 200 เหมือนคอลัมน์รูปเดิม ถ้ามี
  - `home-actions.ts` อ่าน `logo_image_path` และ `hero_background_path` ตรวจกับ `IMAGE_PATH_PATTERN` บันทึก และลบรูปเก่าเมื่อเปลี่ยน
- [ ] **Step 2: รันให้ล้ม** Expected: FAIL (ยังไม่มีไฟล์ / ยังไม่มีชื่อฟิลด์)
- [ ] **Step 3: เขียน**
  - **migration:** หัวไฟล์ `ต้องรัน 0001–0006 ก่อน` รูปแบบเดียวกับ 0006
  - **ชนิดข้อมูลและการแปลงข้อมูล:**
    - `ShopInfoRow` เพิ่ม 2 คอลัมน์
    - `shopInfoFromRow` แปลงเป็น URL
    - `DEFAULT_SHOP_INFO` ใส่ `null` ทั้งคู่
  - **`saveShopInfo`:**
    - select คอลัมน์รูปทั้ง 3
    - หลัง upsert ให้ลบรูปเก่าเฉพาะคอลัมน์ที่เปลี่ยน รวมเป็นการเรียก `removeImages` ครั้งเดียว
  - **`ShopInfoForm`:**
    - ช่อง "โลโก้ร้าน (ไม่บังคับ แนะนำ PNG พื้นใส)" และ "รูปพื้นหลังส่วนบน (ไม่บังคับ รูปบรรยากาศร้านแนวนอน)" อยู่ใน Section "ส่วนบนของหน้าแรก"
    - ใส่ `key` แบบเดียวกับช่องรูปเดิม
    - `uploading` เปลี่ยนเป็นตัวนับ `uploads` เพิ่ม/ลดจาก `onUploadingChange` ปุ่มบันทึก disabled เมื่อ `uploads > 0`
  - **หน้าแอดมิน:** ส่ง path จาก `row`
- [ ] **Step 4: รันให้ผ่าน** Run: `node --test <test>; npx tsc --noEmit -p .; npm run lint` · Expected: ผ่านทั้งหมด

### Task 2: โลโก้ในแถบเมนูและ footer + พื้นใสตอนอัปโหลด

**Files:** Modify `components/brand-logo.tsx`, `components/site-header.tsx:16`, `components/site-footer.tsx:19`, `lib/admin/image-upload.ts`

**Interfaces:**
- Consumes: `ShopInfo.logoUrl` (Task 1)
- Produces: `BrandLogo({ name: string; logoUrl?: string | null; className?: string })`

- [ ] **Step 1: `BrandLogo`**
  - ถ้ามี `logoUrl` ให้แสดง `<span className="relative h-10 w-auto …">` ที่มี `next/image` แทนวงกลม
    - ใช้ `width`/`height` แบบระบุ ไม่ใช่ `fill` เพื่อให้กว้างตามสัดส่วน
    - `className="h-10 w-auto max-w-40 object-contain"`, `sizes="160px"`, `alt=""` (ชื่อร้านเป็นตัวหนังสืออยู่ข้าง ๆ)
  - ไม่มีโลโก้ = วงกลมเดิม
- [ ] **Step 2:** แถบเมนูและ footer ส่ง `logoUrl={shop.logoUrl}`
- [ ] **Step 3: `prepareImage`**
  - วาดลง canvas โดยไม่เติมพื้น แล้วลองแปลงเป็น WebP (เก็บพื้นใส)
  - ถ้าต้อง fallback เป็น JPEG ให้เติมพื้น `#fffdfb` ด้วย `globalCompositeOperation = "destination-over"` แล้วค่อยแปลง
- [ ] **Step 4: ตรวจ** Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: ผ่าน

### Task 3: พื้นหลังส่วนบน + ข้อตรวจ contrast + เอกสาร

**Files:** Modify `scripts/check-theme.mjs`, `components/home/hero-section.tsx`, `README.md`, `supabase/SETUP.md`, `supabase/seed.sql`

**Interfaces:**
- Consumes: `ShopInfo.heroBackgroundUrl` (Task 1)

- [ ] **Step 1: ข้อตรวจ (RED) ข้อ 19**
  - `hero-section.tsx` ต้องมีชั้นไล่เฉดที่มี `via-background/NN`
  - NN ต้อง ≥ 85
  - ตัวหนังสือ `foreground`, `muted-foreground`, `gold-light` บนสี `mix(--background, #ffffff, NN/100)` ต้อง ≥ 4.5:1
- [ ] **Step 2: รันให้ล้ม** Expected: แจ้งว่าไม่พบชั้นไล่เฉด
- [ ] **Step 3: `HeroSection`**
  - **section:** เพิ่ม `relative isolate overflow-hidden`
  - **ถ้ามี `heroBackgroundUrl`:**
    - `<Image fill alt="" sizes="100vw" className="-z-10 object-cover" loading="eager" fetchPriority="high">` เป็นลูกแรกของ section
    - รูปในกรอบซุ้มเปลี่ยนจาก `fetchPriority="high"` เป็นค่าปกติ (ยัง eager) เพราะพื้นหลังเป็นรูปใหญ่สุดของหน้า
    - ชั้นไล่เฉด `aria-hidden` `-z-10`: `bg-gradient-to-b from-background via-background/85 to-background/40 lg:bg-gradient-to-r`
  - **ไม่มีรูปพื้นหลัง:** ไม่มีทั้งสองชั้น
- [ ] **Step 4: เอกสาร**
  - README: เพิ่มแถว `0007_logo_and_hero_background.sql` | โลโก้ร้านและรูปพื้นหลังส่วนบนของหน้าแรก
  - SETUP.md: ลำดับถึง 0007 / "ครบ 7 ไฟล์"
  - seed.sql: 0001–0007
- [ ] **Step 5: ตรวจ**
  - Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: `theme ok`, lint และ build ผ่าน
  - Run: `grep -rn "0006)\|ครบ 6 ไฟล์\|0001–0006" README.md supabase/SETUP.md supabase/seed.sql` · Expected: ไม่พบ
- [ ] **Step 6: STOP ให้เจ้าของร้านตรวจ (ห้าม commit เอง)**
  - รัน 0007 ใน SQL Editor
  - อัปโหลดโลโก้ (PNG พื้นใส) และรูปพื้นหลัง แล้วบันทึก
  - ดูหน้าแรกบนคอมและมือถือ: โลโก้ไม่ล้นแถบเมนู พื้นหลังเห็นทางขวาหรือด้านล่าง และตัวหนังสืออ่านชัด
  - เอารูปออกแล้วบันทึก หน้าแรกต้องกลับเป็นแบบเดิม
