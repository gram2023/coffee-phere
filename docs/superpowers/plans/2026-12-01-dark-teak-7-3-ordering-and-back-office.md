# 7.3 ขั้นตอนสั่งซื้อ หลังร้าน และจอพนักงาน "สักทองยามค่ำ" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ตะกร้า ชำระเงิน ออร์เดอร์ ให้คะแนน หน้าเข้าสู่ระบบ หลังร้าน และจอพนักงาน ใช้มุมโค้ง ช่องกรอก ฉากหลังหน้าต่าง และพื้นผิวตามระบบดีไซน์ข้อ 7 ครบ และกราฟผ่านการตรวจสีบนพื้นเข้ม

**Architecture:**
- สีหลักทำเสร็จใน 7.1 แล้ว ขั้นนี้ปิดส่วนที่เหลือของระบบดีไซน์
- **มุมโค้ง:** ตั้งค่า `--radius-*` ใน `@theme` ให้ตรงสเปก (6/10/12/16px) ที่เดียว แล้วไล่การ์ดที่ใช้ `rounded-lg/xl` ให้เป็น `rounded-2xl`
- **กันถอยหลัง:** ทุกกฎเพิ่มเป็นข้อตรวจใน `scripts/check-theme.mjs` ก่อนแก้ (RED → GREEN)
- **ตั๋วตราปั๊ม:** ใช้คลาส `daylight-art` เดิม (ชุดสีกลางวัน) เพิ่มสีตัวหนังสือให้ครบ ตั๋วจึงเป็นกระดาษสีครีมโดยไม่ต้องเขียนสีใหม่

**Tech Stack:** Next.js 16, Tailwind v4, shadcn/ui (ไม่มี package ใหม่)

**Spec:** `docs/superpowers/specs/2026-12-01-dark-teak-redesign-design.md` (ข้อ 5, 7.1, 7.3, 9 ส่วนตะกร้า–ให้คะแนน/เข้าสู่ระบบ/หลังร้าน/กราฟ, 10 แถว 7.3, 11)

## Global Constraints

- ไม่ติดตั้ง package ใหม่ ไม่เปลี่ยนขั้นตอนการสั่ง/จ่าย/สถานะ ไม่เปลี่ยนข้อความ
- มุมโค้ง: ปุ่มและช่องกรอก 10px การ์ด 16px รูปในการ์ด 12px ป้ายเล็ก 6px
- เงา: ไม่มีโดยปริยาย ใช้เฉพาะชั้นที่ลอยจริง (แผงเลื่อน หน้าต่าง ตราปั๊ม กล่องข้อมูลกราฟ)
- กระจกฝ้า: ไม่ใช้ ยกเว้นแถบที่ติดอยู่ด้านบน (`site-header.tsx`, `category-nav.tsx`)
- ลายไม้ฉลุสีทอง: ใต้แถบเมนูหน้าร้านและแถบหลังร้านเท่านั้น
- QR พร้อมเพย์อยู่บนพื้นขาว · ช่องกรอกตัวหนังสือ 16px · ตัวอย่างในช่องกรอก `#9c8673`
- หลังแต่ละ Task: `node scripts/check-theme.mjs`, `npm run lint`, `npm run build` ต้องผ่าน
- **ไม่ commit เอง** จบแผนแล้วหยุดให้เจ้าของร้านตรวจ

## Review Focus

1. **ตั๋วตราปั๊มบนจอพนักงาน:** ตัวหนังสือทุกบรรทัด (เลขออร์เดอร์ "สลิปใหม่" ชนิดการรับ จำนวนชิ้น) ต้องเป็นสีเข้มบนกระดาษครีม ไม่มีสีครีมบนครีม (Task 3)
2. **มุมโค้งใหม่ทั้งเว็บ:** การเปลี่ยน `--radius-lg` จาก 8 เป็น 10px ส่งผลถึงหน้าแรก/เมนู/เมล็ดด้วย ปุ่ม ช่องกรอก การ์ดสินค้าต้องไม่มีขอบแหว่งหรือรูปล้นกรอบ (Task 1)
3. **ฉากหลังหน้าต่างมืด 60%:** แผงสั่ง ตะกร้า หน้าต่างยืนยันยกเลิก/ปฏิเสธสลิป ต้องอ่านเนื้อหาในหน้าต่างได้ และกดที่ว่างเพื่อปิดได้เหมือนเดิม (Task 1)
4. **แถบหลังร้านสูงขึ้น 10px (ลายไม้ฉลุ):** ไม่มีเนื้อหาจอพนักงานหรือแท็บแอดมินถูกบัง (Task 3)
5. **ช่องกรอก:** ข้อความตัวอย่างต้องดูต่างจากข้อความที่พิมพ์ (ครีม) ชัดเจน ช่องกรอกหลายบรรทัด (หมายเหตุ ที่อยู่) ตัวหนังสือ 16px ไม่ซูมบน iPhone (Task 1)

## File Structure

| ไฟล์ | หน้าที่ในแผนนี้ |
|---|---|
| `scripts/check-theme.mjs` | ข้อตรวจใหม่ ข้อ 6–10 |
| `app/globals.css` | `--radius-*` ใน `@theme`, `--placeholder`, `daylight-art` เพิ่มสีตัวหนังสือ, คอมเมนต์ลายไม้ฉลุ |
| `components/ui/input.tsx`, `textarea.tsx`, `sheet.tsx`, `alert-dialog.tsx` | สีตัวอย่าง ตัวหนังสือ 16px ฉากหลัง 60% ไม่เบลอ |
| `components/home/gallery-section.tsx:73` | ป้ายใต้รูปไม่เบลอ (ป้ายลอยกระจกฝ้าในข้อ 4 ของสเปก) |
| การ์ด 32 จุดใน `components/{admin,auth,cart,catalog,orders,staff,home}`, `components/coming-soon.tsx`, `app/(shop)/{no-access,orders}`, `app/admin/{ratings,users}` | `rounded-2xl` |
| `components/catalog/option-group.tsx:38`, `components/orders/rating-form.tsx:63` | ปุ่มตัวเลือก `rounded-lg` |
| `components/orders/promptpay-card.tsx:30`, `components/staff/staff-order-card.tsx:37` | เอาเงาออก |
| `components/admin/rating-list.tsx:22` | เลขออร์เดอร์ใช้ Pridi |
| `components/back-office/back-office-shell.tsx` | ลายไม้ฉลุใต้แถบหลังร้าน |
| `components/staff/new-order-stamp.tsx` | ตั๋วกระดาษครีม ฉากหลังมืดไม่เบลอ ปุ่ม 10px |

---

### Task 1: มุมโค้ง ช่องกรอก และฉากหลังหน้าต่าง

**Files:** Modify `scripts/check-theme.mjs`, `app/globals.css`, `components/ui/input.tsx`, `components/ui/textarea.tsx`, `components/ui/sheet.tsx:40`, `components/ui/alert-dialog.tsx:39`, `components/home/gallery-section.tsx:73`

**Interfaces:**
- Produces: utility `text-placeholder`; ค่ามุม `rounded-md` 6px, `rounded-lg` 10px, `rounded-xl` 12px, `rounded-2xl` 16px (Task 2 ใช้)

- [ ] **Step 1: เพิ่มข้อตรวจ (RED)**
  - `EXPECTED_TOKENS` เพิ่ม `placeholder: "#9c8673"` และ `CONTRAST_RULES` เพิ่ม `["placeholder", "background", 4.5]`, `["placeholder", "card", 4.5]`
  - **ข้อ 6 มุมโค้ง:** อ่านบล็อก `@theme inline { … }` ต้องมี `--radius-md: 6px`, `--radius-lg: 10px`, `--radius-xl: 12px`, `--radius-2xl: 16px`
  - **ข้อ 7 กระจกฝ้า:** `backdrop-blur` ใน `.tsx` ทุกไฟล์ (รวม `components/ui`) ใช้ได้เฉพาะ `components/site-header.tsx`, `components/catalog/category-nav.tsx`
  - **ข้อ 8 ฉากหลังหน้าต่าง:** `sheet.tsx` และ `alert-dialog.tsx` ต้องมี `bg-black/60`
  - **ข้อ 9 ช่องกรอก:** `input.tsx` และ `textarea.tsx` ต้องมี `placeholder:text-placeholder` และ `textarea.tsx` ต้องไม่มี `md:text-sm`
- [ ] **Step 2: รันให้ล้ม**
  Run: `node scripts/check-theme.mjs` · Expected: exit 1 ครบ 5 กลุ่ม:
  - ไม่มี `--placeholder` (contrast 2 คู่ตรวจไม่ได้)
  - มุมโค้ง 4 ค่า
  - กระจกฝ้า 4 จุด (`sheet`, `alert-dialog`, `gallery-section`, `new-order-stamp`)
  - ฉากหลัง 2 ไฟล์
  - ช่องกรอก 3 ข้อ
- [ ] **Step 3: แก้**
  - `globals.css`:
    - `:root` เพิ่ม `--placeholder: #9c8673`
    - `@theme inline` เพิ่ม `--color-placeholder: var(--placeholder)`
    - เปลี่ยน `--radius-md/lg/xl/2xl` เป็นค่าคงที่ตามข้อ 6 (`--radius-sm` และ `--radius-3xl/4xl` คงสูตรเดิม)
  - `input.tsx`, `textarea.tsx`: `placeholder:text-muted-foreground` → `placeholder:text-placeholder`
  - `textarea.tsx`: เอา `md:text-sm` ออก และ `px-2.5` → `px-3.5` ให้ตรงกับ `input`
  - `sheet.tsx`, `alert-dialog.tsx`: `bg-black/10` → `bg-black/60` และเอา `supports-backdrop-filter:backdrop-blur-xs` ออก
  - `gallery-section.tsx:73`: เอา `backdrop-blur-sm` ออก (พื้น `bg-background/90` เดิมพอ)
  - `new-order-stamp.tsx` ยังล้มข้อ 7 จนกว่าจะถึง Task 3
- [ ] **Step 4: รันให้ผ่านทุกข้อยกเว้น `new-order-stamp`**
  Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: เหลือข้อเดียว (`new-order-stamp.tsx` กระจกฝ้า) lint และ build ผ่าน

### Task 2: การ์ด ปุ่มตัวเลือก และเงา

**Files:** Modify `scripts/check-theme.mjs` และไฟล์ที่ข้อตรวจชี้ (32 บรรทัดการ์ด 2 ปุ่มตัวเลือก 2 เงา) + `components/admin/rating-list.tsx:22`

**Interfaces:**
- Consumes: ค่ามุมจาก Task 1

- [ ] **Step 1: เพิ่มข้อตรวจ (RED)** ใช้ไฟล์ `.tsx` ใต้ `components/` และ `app/` นอก `components/ui` และ `components/illustrations`
  - **ข้อ 10 การ์ด:** บรรทัดที่มี `bg-card` และคำ `border` และ `rounded-(sm|md|lg|xl)\b` แต่ไม่มี `\bh-\d+` (ไม่ใช่ปุ่มสูงคงที่) → "การ์ดต้องเป็น rounded-2xl (16px)"
  - **ข้อ 11 ปุ่มตัวเลือก:** บรรทัดที่มี `has-checked:` ต้องไม่มี `rounded-md` → "ปุ่มตัวเลือกต้องเป็น rounded-lg (10px)"
  - **ข้อ 12 เงา:** `\bshadow(-[\w[\]/(),_-]+)?\b` ใช้ได้เฉพาะชั้นที่ลอย `components/admin/dashboard/chart-tooltip.tsx`, `components/staff/new-order-stamp.tsx`
- [ ] **Step 2: รันให้ล้ม**
  Run: `node scripts/check-theme.mjs` · Expected: exit 1 การ์ด 32 บรรทัด ปุ่มตัวเลือก 2 (`option-group.tsx:38`, `rating-form.tsx:63`) เงา 2 (`promptpay-card.tsx:30`, `staff-order-card.tsx:37`) และกระจกฝ้า `new-order-stamp` จาก Task 1
- [ ] **Step 3: แก้**
  - การ์ด 32 บรรทัด: `rounded-lg`/`rounded-xl` → `rounded-2xl`
  - ปุ่มตัวเลือก 2 บรรทัด: `rounded-md` → `rounded-lg`
  - เงา 2 บรรทัด: เอา `shadow-sm` ออก (กรอบ QR ยังเป็น `bg-white` กับ `ring-1 ring-border`)
  - **โครงระหว่างโหลดของการ์ดเดียวกัน ให้มุมตรงกัน** (ไม่มีข้อตรวจ):
    - `admin-dashboard.tsx:104,105,108,109`
    - `protected-page.tsx:37`
    - `cart-view.tsx:84,85`
  - `rating-list.tsx:22`: เลขออร์เดอร์เพิ่ม `font-heading` (สเปกข้อ 7.2 เลขออร์เดอร์เป็น Pridi)
- [ ] **Step 4: รันให้ผ่าน**
  Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: เหลือข้อเดียว (`new-order-stamp.tsx` กระจกฝ้า) lint และ build ผ่าน

### Task 3: แถบหลังร้านและตั๋วตราปั๊ม

**Files:** Modify `scripts/check-theme.mjs`, `app/globals.css`, `components/back-office/back-office-shell.tsx`, `components/staff/new-order-stamp.tsx`

**Interfaces:**
- Consumes: `daylight-art` (7.2) ซึ่งตั้งค่า `--card #fffdfb --muted-foreground #6a4a36 --shutter #2f5d50 --teak-gold #b0743a`

- [ ] **Step 1: เพิ่มข้อตรวจ (RED)**
  - **ข้อ 13:** `back-office-shell.tsx` ต้องมี `className="fretwork"`
  - **ข้อ 14:**
    - `new-order-stamp.tsx` ต้องมี `daylight-art` และ `bg-black/60` และต้องไม่มี `rounded-full`
    - บล็อก `@utility daylight-art` ต้องมี `--foreground: #3b2418` และ `--card-foreground: #3b2418`
- [ ] **Step 2: รันให้ล้ม**
  Run: `node scripts/check-theme.mjs` · Expected: exit 1 ข้อ 13, ข้อ 14 ทุกข้อย่อย และกระจกฝ้า `new-order-stamp`
- [ ] **Step 3: แก้**
  - **`globals.css`:**
    - `daylight-art` เพิ่ม `--foreground: #3b2418; --card-foreground: #3b2418;` (ค่ากลางวันเดิมจาก 9d0becc)
    - คอมเมนต์เปลี่ยนเป็น "ภาพวาดประกอบและตั๋วตราปั๊มบนจอพนักงาน"
    - คอมเมนต์ `fretwork` เปลี่ยนเป็น "ใต้แถบเมนูหน้าร้านและแถบหลังร้าน (และหัวตั๋วตราปั๊ม)"
  - **`back-office-shell.tsx`:** `<div aria-hidden="true" className="fretwork" />` เป็นลูกตัวสุดท้ายของ `<header>` (ใต้แท็บ)
  - **`new-order-stamp.tsx`:**
    - ฉากหลัง `bg-teak/60 … backdrop-blur-[2px]` → `bg-black/60`
    - กล่องตั๋ว (บรรทัด 58) เพิ่ม `daylight-art`
    - ปุ่ม "ไปตรวจสลิป" `rounded-full` → `rounded-lg`
- [ ] **Step 4: รันให้ผ่าน**
  Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: `theme ok` lint และ build ผ่าน และ CSS ที่ build แล้วมี `.daylight-art{…--foreground:#3b2418…}`

### Task 4: กราฟ ตรวจทั้งหมด แล้วหยุดให้ตรวจ

**Files:** ไม่มี (ตรวจอย่างเดียว ถ้าสีกราฟไม่ผ่านให้แก้ `--chart-1` ใน `globals.css`)

- [ ] **Step 1: ตรวจสีกราฟ**
  Run: `node <dataviz>/scripts/validate_palette.js "#118560" --mode dark --surface "#241911"` · Expected: `ALL CHECKS PASS` (ตรวจตอนเขียนแผนแล้วผ่าน ไม่ต้องเปลี่ยนสี; ถ้าไม่ผ่าน เลือกเขียวขั้นที่ผ่าน ห้ามใช้ทอง)
- [ ] **Step 2: ตรวจหน้าที่เปิดได้โดยไม่ล็อกอิน**
  Run: `npx next start -p 3126` (จำกัด 60 วินาที) แล้ว curl `/login`, `/register`, `/reset-password`, `/staff`
  Expected: สามหน้าแรก 200 และกรอบฟอร์มมี `rounded-2xl`, `/staff` เป็น 307 ไป `/login?next=%2Fstaff`
- [ ] **Step 3: STOP ให้เจ้าของร้านตรวจ (ห้าม commit เอง)** รายการตรวจ (ครอบคลุม Review Focus):
  - **ทั้งเว็บ:** ปุ่มและช่องกรอกมุม 10px การ์ด 16px ดูเข้ากันทุกหน้า รวมหน้าแรก/เมนู/เมล็ด
  - **สั่งซื้อจนจบ:** ใส่ตะกร้า → ตะกร้า → ชำระเงิน (QR บนพื้นขาว สแกนได้) → แนบสลิป → หน้าออร์เดอร์ (เลขออร์เดอร์ Pridi) → ได้รับแล้ว → ให้คะแนน (ปุ่มที่เลือกเป็นสีทอง)
  - **หน้าต่างและแผงเลื่อน:** ฉากหลังมืดชัด อ่านเนื้อหาได้ กดที่ว่างปิดได้
  - **ช่องกรอก:** ข้อความตัวอย่างสีจางกว่าที่พิมพ์ชัดเจน ช่องหมายเหตุ/ที่อยู่ไม่ซูมบน iPhone
  - **หลังร้าน:** มีลายไม้ฉลุใต้แถบ ไม่บังเนื้อหา แท็บที่เลือกขีดทอง
  - **จอพนักงาน:** สั่งจากอีกเครื่องแล้วตั๋วตราปั๊มเป็นกระดาษครีม ตัวหนังสือเข้มอ่านชัด ฉากหลังมืด
  - **แดชบอร์ด:** กราฟสีเขียวอ่านง่ายบนการ์ดเข้ม
  - commit เมื่อเจ้าของร้านสั่ง แล้วเขียนแผน 7.4 (อนิเมชัน) ต่อ
