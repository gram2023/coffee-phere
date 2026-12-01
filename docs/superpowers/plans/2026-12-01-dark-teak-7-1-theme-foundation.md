# 7.1 ฐานธีม "สักทองยามค่ำ" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ทุกหน้าเป็นพื้นไม้สักเข้ม ไม่มีตัวหนังสือที่มองไม่เห็น ปุ่มและช่องกรอกสูงตามเอกสารออกแบบข้อ 7.3

**Architecture:** แก้ค่าตัวแปรสีใน `:root` ของ `app/globals.css` ทั้งตัวแปรกลางของ shadcn และสีประจำร้าน (`--teak`, `--rose`, `--shutter`, `--teak-gold`, `--star`) ซึ่งครอบคลุมเกือบทุกจุดในเว็บ จากนั้นไล่แก้เฉพาะจุดที่ใช้สีผิดบทบาทบนพื้นเข้ม และปรับขนาดปุ่ม/ช่องกรอกที่ต้นทาง (`components/ui`) แล้วไล่จุดที่เขียนความสูงเองต่ำกว่า 44px มีสคริปต์ `scripts/check-theme.mjs` ทำหน้าที่เป็นเทสต์ที่ต้องผ่าน

**Tech Stack:** Next.js 16, Tailwind v4, shadcn/ui, Node (สคริปต์ตรวจ ไม่ใช้ package ใหม่)

**Spec:** `docs/superpowers/specs/2026-12-01-dark-teak-redesign-design.md` (ข้อ 7.1–7.3 และข้อ 9 ส่วนแถบเมนูกับ footer)

## Global Constraints

- ห้ามติดตั้ง package ใหม่
- แก้เฉพาะที่แผนนี้ระบุ (หน้าแรกแบบเวอร์ชัน 2 การ์ดใหม่ หลังร้าน กราฟ ตราปั๊ม และอนิเมชัน เป็นของ 7.2–7.4)
- กติกาทอง: ทองใช้กับการกระทำ (ปุ่มหลัก ขีดใต้แท็บที่เลือก วงโฟกัส) และคำเน้นในหัวข้อเท่านั้น ไม่ใช้กับไอคอนตกแต่ง ราคา หรือสถานะ
- contrast: ตัวหนังสือ ≥ 4.5:1, ขอบปุ่มและช่องกรอก ≥ 3:1
- ปุ่มหลัก 52px (`h-13`) ตัวหนังสือ 17px, ปุ่มอื่นที่กดได้ ≥ 44px (`h-11`/`size-11`), ช่องกรอก 48px (`h-12`) ตัวหนังสือ 16px
- หลังแต่ละ Task: `npm run lint` และ `npm run build` ต้องผ่าน
- **ไม่ commit เอง**: จบแผนแล้วหยุดให้เจ้าของร้านตรวจ commit เมื่อเจ้าของร้านสั่งเท่านั้น (กฎใน CLAUDE.md ใช้แทนขั้น commit ของ skill)

## Review Focus

1. **ส่วนที่ยังเป็นพื้นสว่างกับตัวหนังสือเข้ม** (ปุ่ม Google, กล่อง QR, ตั๋วตราปั๊ม, ภาพวาดที่ใช้สี `teak`) ต้องไม่มีตัวหนังสือที่หายไป ตรวจใน Task 4 ด้วยรายการหน้า
2. **ภาพวาดสำรอง** (`HeroScene`, ภาพในแกลเลอรีเมื่อยังไม่มีรูป) สีจะเพี้ยนเพราะ `--teak` กลายเป็นสีพื้นผิว ยอมรับใน 7.1 แต่ต้องไม่ทำให้หน้าพัง (7.2 แก้ `HeroScene`) ตรวจใน Task 4
3. **วงโฟกัสตอนกด Tab** ต้องมองเห็นบนพื้นเข้มทุกปุ่มและช่องกรอก ตรวจใน Task 4
4. **ข้อความ error และสำเร็จ** ในกล่อง `FormMessage` และในการ์ด ต้องอ่านออก ตรวจด้วยสคริปต์ใน Task 1 และดูจริงใน Task 4
5. **ปุ่มคู่ในแผงสั่งเมนู/เมล็ด** (หลังเพิ่มความสูงและตัวหนังสือ 17px) ต้องไม่ขึ้นบรรทัดใหม่ที่จอกว้าง 360px ตรวจใน Task 4

## File Structure

| ไฟล์ | หน้าที่ในแผนนี้ |
|---|---|
| `scripts/check-theme.mjs` (ใหม่) | เทสต์ของธีม: ค่าตัวแปร, contrast, themeColor, ห้ามทองตกแต่ง, ห้ามปุ่มเล็กกว่า 44px |
| `app/globals.css` | ค่าตัวแปรสีใหม่ใน `:root` + คอมเมนต์ธีมด้านบน |
| `app/layout.tsx` | `themeColor` |
| `components/ui/button.tsx`, `components/ui/input.tsx`, `components/auth/form-field.tsx` | ขนาดตั้งต้นของปุ่มและช่องกรอก |
| ไฟล์ในรายการของ Task 3 และ Task 4 | แก้สีผิดบทบาท และความสูงที่เขียนเอง |

---

### Task 1: สคริปต์ตรวจธีม (เทสต์ที่ต้องล้มก่อน)

**Files:**
- Create: `scripts/check-theme.mjs`

**Interfaces:**
- Produces: คำสั่ง `node scripts/check-theme.mjs` พิมพ์ทุกข้อที่ไม่ผ่าน (หนึ่งบรรทัดต่อข้อ) จบด้วย exit code 1 ถ้ามีข้อไม่ผ่าน หรือพิมพ์ `theme ok` และ exit 0

- [ ] **Step 1: เขียน `scripts/check-theme.mjs`** (Node ล้วน ใช้ `fs` กับ regex) ให้ตรวจ 5 กลุ่ม:

  1. **ค่าตัวแปรใน `:root`** ของ `app/globals.css` ต้องเท่ากับค่านี้พอดี (ไม่สนตัวพิมพ์เล็กใหญ่):
     `--background #1a120d`, `--foreground #f4ebe1`, `--card #241911`, `--card-foreground #f4ebe1`, `--popover #2e2017`, `--popover-foreground #f4ebe1`, `--primary #c99a62`, `--primary-foreground #1a120d`, `--secondary #2e2017`, `--secondary-foreground #f4ebe1`, `--muted #2e2017`, `--muted-foreground #b9a593`, `--accent #2e2017`, `--accent-foreground #f4ebe1`, `--destructive #f08470`, `--border #3d2c20`, `--input #8a7260`, `--ring #c99a62`, `--teak #241911`, `--teak-foreground #f4ebe1`, `--teak-gold #c99a62`, `--rose #e9c4bc`, `--rose-foreground #3b2418`, `--shutter #5fae86`, `--shutter-foreground #1a120d`, `--star #e2bd8a`
  2. **contrast (สูตร WCAG relative luminance)** คำนวณจากค่าที่อ่านได้:
     - ≥ 4.5: `foreground` บน `background`/`card`/`popover`; `muted-foreground` บน `background`/`card`/`popover`; `primary-foreground` บน `primary`; `destructive` บน `background`/`card`; `shutter` บน `background`/`card`; `shutter-foreground` บน `shutter`; `rose-foreground` บน `rose`; `teak-foreground` บน `teak`
     - ≥ 3: `input` บน `background` และบน `card`; `star` บน `card`
  3. **`themeColor: "#1a120d"`** อยู่ใน `app/layout.tsx`
  4. **ห้ามทองตกแต่ง:** ไม่มี `text-teak-gold` ในไฟล์ `.tsx` ใต้ `components/` และ `app/` ยกเว้นโฟลเดอร์ `components/illustrations/`
  5. **ห้ามปุ่มเล็ก:** ทุกบรรทัดใน `.tsx` ใต้ `components/` และ `app/` (ยกเว้น `components/ui/` และ `components/illustrations/`) ที่มี `\b(h|size)-(7|8|9|10)\b` ต้องเป็นของที่กดไม่ได้ คือบรรทัดนั้นมี `animate-pulse` หรือ `aria-hidden` หรือขึ้นต้นด้วยไอคอน (`<[A-Z]\w* className="…size-…`) หรือตรงกับ 2 ข้อยกเว้นนี้: `"grid size-9 place-items-center rounded-full"` (brand-logo) และ `size-10 shrink-0 place-items-center rounded-full bg-background` (visit-section) บรรทัดอื่นถือว่าไม่ผ่าน พร้อมพิมพ์ `ไฟล์:บรรทัด`

- [ ] **Step 2: รันให้เห็นว่าล้ม**

  Run: `node scripts/check-theme.mjs`
  Expected: exit 1 และมีบรรทัดไม่ผ่านของทั้ง 5 กลุ่ม (ค่าตัวแปรยังเป็นธีมสว่าง, `themeColor` ยังเป็น `#faf6f2`, มี `text-teak-gold` อย่างน้อย 8 จุด, ปุ่มเล็กอย่างน้อย 19 จุด)

### Task 2: ตัวแปรสีชุดไม้สักเข้มและ themeColor

**Files:**
- Modify: `app/globals.css` (บล็อก `:root` และคอมเมนต์ธีมที่อยู่เหนือมัน)
- Modify: `app/layout.tsx` (`viewport.themeColor`)

**Interfaces:**
- Consumes: ค่าทั้งหมดในกลุ่ม 1 ของ Task 1
- Produces: utility เดิมทั้งหมด (`bg-background`, `bg-teak`, `text-shutter` …) ได้ค่าใหม่โดยไม่ต้องแก้ชื่อคลาส

- [ ] **Step 1: แทนค่าใน `:root`** ตามรายการกลุ่ม 1 ของ Task 1 ไม่แตะ `--chart-*`, `--radius`, `--sidebar-*`, `--header-height` และบล็อก `.dark` เขียนคอมเมนต์ธีมด้านบนใหม่ให้บอกบทบาท (พื้นไม้สักเข้ม การ์ด ครีม ทอง = การกระทำ, `--teak` = พื้นผิวเข้ม เช่น footer และแถบหลังร้าน, `--shutter` = สำเร็จ/สถานะ, `--rose` = ป้ายสีอ่อน) และบอกว่าตรวจ contrast ด้วย `scripts/check-theme.mjs`
- [ ] **Step 2: `themeColor` เป็น `"#1a120d"`** ใน `app/layout.tsx`
- [ ] **Step 3: รันสคริปต์**

  Run: `node scripts/check-theme.mjs`
  Expected: กลุ่ม 1–3 ผ่านหมด ส่วนกลุ่ม 4–5 ยังไม่ผ่าน (แก้ใน Task 3–4)

### Task 3: ไล่แก้สีที่ใช้ผิดบทบาทบนพื้นเข้ม

**Files (Modify):**
- `components/cart/cart-view.tsx:95`, `app/(shop)/orders/page.tsx:53`, `components/orders/slip-upload-form.tsx:92`, `components/catalog/product-thumb.tsx:20`, `components/home/about-section.tsx:35`, `components/beans/bean-catalog.tsx:75`, `components/admin/admin-home.tsx:109`, `components/admin/image-upload-field.tsx:103`
- `components/catalog/price-line.tsx`, `components/beans/roast-scale.tsx`, `components/home/hero-section.tsx`, `components/site-footer.tsx`, `components/brand-logo.tsx`, `components/staff/staff-order-card.tsx`, `components/auth/form-message.tsx`, `components/orders/order-live-status.tsx`, `components/staff/staff-board.tsx`

**Interfaces:**
- Consumes: ตัวแปรจาก Task 2
- Produces: ไม่มี (แก้หน้าตาอย่างเดียว)

- [ ] **Step 1: ไอคอนตกแต่งสีทอง** ใน 8 จุดแรก เปลี่ยน `text-teak-gold` เป็น `text-muted-foreground`
- [ ] **Step 2: ราคาเป็นสีครีม** ใน `price-line.tsx`: ราคา `text-shutter` เป็น `text-foreground` และเส้นจุดนำสายตา `border-teak-gold/50` เป็น `border-border`
- [ ] **Step 3: ระดับการคั่ว** ใน `roast-scale.tsx`: ขั้นที่เต็ม `bg-teak` เป็น `bg-foreground` (ขั้นที่ว่างยังเป็น `bg-input`)
- [ ] **Step 4: ส่วนบนหน้าแรกพื้นเข้มชั่วคราว** ใน `hero-section.tsx`: section `bg-rose text-rose-foreground` เป็น `bg-background text-foreground`, ปุ่มรองเอาคลาสสีเฉพาะ (`border-teak/30 bg-transparent hover:bg-teak/5 hover:text-rose-foreground`) ออกให้ใช้ `variant="outline"` ตามปกติ, กรอบรูป `ring-teak/15` เป็น `ring-border` (หน้าตาเต็มแบบเวอร์ชัน 2 ทำใน 7.2)
- [ ] **Step 5: footer** ใน `site-footer.tsx`: เพิ่ม `border-t border-border` ที่ `<footer>` (พื้น `bg-teak` ตอนนี้คือสีการ์ด `#241911` แล้ว)
- [ ] **Step 6: วงกลมโลโก้** ใน `brand-logo.tsx`: tone `default` จาก `bg-teak text-teak-foreground` เป็น `bg-rose text-teak` (วงกลมเข้มจะกลืนกับแถบเมนูเข้ม)
- [ ] **Step 7: ป้าย "ใหม่" บนการ์ดจอพนักงาน** ใน `staff-order-card.tsx`: `bg-teak text-teak-foreground` เป็น `bg-rose text-rose-foreground`
- [ ] **Step 8: กล่องข้อความ info** ใน `form-message.tsx`: `border-teak-gold/40` เป็น `border-input`
- [ ] **Step 9: จุดสถานะการเชื่อมต่อ** ใน `order-live-status.tsx` และ `staff-board.tsx`: จุดตอนเชื่อมต่อ/หลุด `bg-teak-gold` เป็น `bg-muted-foreground` (จุดตอนเชื่อมต่อสด `bg-shutter` คงเดิม)
- [ ] **Step 10: ปุ่ม "เข้าสู่ระบบ" เป็นปุ่มรอง** ใน `components/header-account.tsx:23` เพิ่ม `variant="outline"` (ข้อ 9 ของเอกสาร: ทองบนแถบเมนูจะแย่งกับปุ่มหลักของหน้า)
- [ ] **Step 11: รันสคริปต์ + lint + build**

  Run: `node scripts/check-theme.mjs; npm run lint; npm run build`
  Expected: สคริปต์เหลือไม่ผ่านแค่กลุ่ม 5 (ปุ่มเล็ก) lint และ build ผ่าน

### Task 4: ขนาดปุ่มและช่องกรอก แล้วตรวจทั้งเว็บ

**Files (Modify):**
- `components/ui/button.tsx` (variant `size`), `components/ui/input.tsx`, `components/auth/form-field.tsx:31`
- ปุ่มที่เขียนความสูงเองต่ำกว่า 44px (19 จุด): `admin/availability-toggle.tsx:31`, `admin/bean-admin-list.tsx:100`, `admin/delete-dialog.tsx:46`, `admin/gallery-forms.tsx:107`, `admin/image-upload-field.tsx:112,120`, `admin/menu-admin-list.tsx:92`, `admin/review-admin-list.tsx:82`, `admin/user-role-form.tsx:32,40`, `back-office/back-office-shell.tsx:52,65`, `beans/bean-order-sheet.tsx:66`, `cart/cart-line-row.tsx:46`, `catalog/category-nav.tsx:21`, `header-account.tsx:23`, `menu/menu-order-sheet.tsx:86`, `site-nav.tsx:46`, `staff/staff-board.tsx:245` (ทั้งหมดอยู่ใต้ `components/`)
- ปุ่มหลักที่ตอนนี้ `h-12` ทุกจุด (17 จุด ใน `bean-order-sheet`, `menu-order-sheet`, `cart-view`, `hero-section`, `visit-section`, `order-feedback`, `rating-form`, `slip-upload-form`, `staff-order-card`, `app/(shop)/orders/[id]/page.tsx`)

**Interfaces:**
- Consumes: ไม่มี
- Produces: `<Button>` ไม่ระบุ size สูง 44px, `size="lg"` สูง 52px, `size="icon"` 44px, `size="icon-lg"` 48px

- [ ] **Step 1: ขนาดตั้งต้นของปุ่ม** ใน `button.tsx`: `default` เป็น `h-11 gap-2 px-4 text-base`, `lg` เป็น `h-13 gap-2 px-6 text-[17px]`, `icon` เป็น `size-11`, `icon-lg` เป็น `size-12` (คงคลาส `has-data-[icon=…]` เดิมไว้, `xs`/`sm`/`icon-xs`/`icon-sm` ไม่มีที่ใช้ ไม่แตะ) และ variant `outline` เปลี่ยน `border-border` เป็น `border-input` (ขอบปุ่มรอง `#8a7260` ผ่าน 3:1 ตามข้อ 7.1 ของเอกสาร)
- [ ] **Step 2: ช่องกรอก** ใน `input.tsx`: `h-8` เป็น `h-12`, `px-2.5` เป็น `px-3.5`, เอา `md:text-sm` ออก (ให้ 16px ทุกจอ) และใน `form-field.tsx:31` `h-11` เป็น `h-12` ข้อความตัวอย่างในช่องกรอกคงเป็น `placeholder:text-muted-foreground` (`#b9a593` = 7.25:1 บนการ์ด ผ่านเกณฑ์มากกว่า `#9c8673` ในเอกสาร และไม่ต้องเพิ่มสีใหม่)
- [ ] **Step 3: ปุ่มเล็ก 19 จุด** ในรายการข้างบน เปลี่ยน `h-9`/`h-10` เป็น `h-11` และ `size-10` เป็น `size-11` (ช่องเลือกใน `user-role-form.tsx:32` เป็น `h-12` เท่าช่องกรอก)
- [ ] **Step 4: ปุ่มหลัก** ทุก `h-12` บน `<Button>` และปุ่มใน `className` ของปุ่มตามรายการ เปลี่ยนเป็น `h-13` และ `text-base` เป็น `text-[17px]`
- [ ] **Step 5: รันสคริปต์ + lint + build**

  Run: `node scripts/check-theme.mjs; npm run lint; npm run build`
  Expected: `theme ok`, lint และ build ผ่าน

- [ ] **Step 6: เปิดเว็บที่ build แล้วเช็กว่าหน้าไม่พัง**

  Run: `npx next start -p 3125` (จำกัดเวลา 60 วินาที) แล้วเรียก `/`, `/login`, `/register` และ `/admin` ด้วย curl
  Expected: 200 สำหรับ 3 หน้าแรก และ 307 ไป `/login?next=%2Fadmin` สำหรับ `/admin` และ HTML ของ `/` มี `main-content` กับ `<footer`

- [ ] **Step 7: STOP ให้เจ้าของร้านตรวจ (ห้าม commit เอง)** สรุปสิ่งที่เปลี่ยนแล้วให้เจ้าของร้านเปิดตรวจตามรายการนี้ (ครอบคลุม Review Focus ทั้ง 5 ข้อ):
  - **มือถือกว้าง 360px:** หน้าแรก เมนู (เปิดแผงสั่งแล้วดูว่าปุ่มคู่ไม่ขึ้นบรรทัดใหม่) เมล็ดกาแฟ ตะกร้า ชำระเงิน ออร์เดอร์ ให้คะแนน เข้าสู่ระบบ (ปุ่ม Google อ่านออก)
  - **หลังร้าน:** แดชบอร์ด ฟอร์มเมนู ผู้ใช้และสิทธิ์ จอพนักงาน (ตั๋วตราปั๊มจะเป็นพื้นเข้มไปก่อน แก้ใน 7.3)
  - **กด Tab ไล่ทุกหน้า:** วงโฟกัสสีทองต้องมองเห็น
  - **ข้อความ error และสำเร็จ:** ลองกรอกฟอร์มผิด และลองบันทึกสำเร็จในหลังร้าน
  - **ภาพวาดสำรอง:** สีอาจเพี้ยนได้ (แก้ใน 7.2) แต่หน้าต้องไม่พัง
  - commit เมื่อเจ้าของร้านสั่งเท่านั้น แล้วเขียนแผน 7.2 ต่อ
