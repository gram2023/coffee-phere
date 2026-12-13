# ออกแบบใหม่ "ครีมคาราเมล" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** เว็บโทนครีม ขาว และคาราเมล พร้อมแถบน้ำตาลเข้ม และหน้าแรกจัดตามรูปตัวอย่างของเจ้าของร้าน:
- ส่วนบนเป็นรูปเต็มจอกับตัวเขียนลายมือ
- เกี่ยวกับร้าน, เมนูแนะนำ, ทำไมต้องร้านเรา
- แถบชวนสั่ง และรีวิวทีละอัน

**Architecture:**
- **สี:** พื้นสว่างอยู่ใน `:root` ส่วนพื้นเข้มเป็น `@utility dark-surface` ที่ตั้งตัวแปรสีเดิมใหม่ภายในแถบ ชิ้นส่วนข้างในจึงใช้คลาสเดิมได้
- **หน้าแรก:** แยกเป็นส่วน ๆ ใน `components/home/`
- **ข้อตรวจ:** `scripts/check-theme.mjs` ล็อกค่าสีและคู่ contrast ก่อนแก้

**Tech Stack:** Next.js 16, Tailwind v4, `next/font/google` (Charm) ไม่มี package ใหม่

**Spec:** `docs/superpowers/specs/2026-12-13-coffee-cream-redesign-design.md` (ตารางข้อ 3 คือค่าที่ต้องใช้)

## Global Constraints

- **ค่าสี:** ตามข้อ 3 ทุกตัว ตัวหนังสือ ≥ 4.5 ขอบช่องกรอก ≥ 3 วงโฟกัส 50% ≥ 3 ทั้งพื้นสว่างและ `dark-surface`
- **คาราเมล = การกระทำ** · คาราเมลอ่อน = คำตัวเขียนบนพื้นเข้ม · เขียว = ตัวเลขและสำเร็จ · น้ำตาลกาแฟ = ป้ายระดับคั่ว
- **ข้อความจากฐานข้อมูลยังแก้ได้จากแอดมิน** (สโลแกน ข้อความแนะนำ จุดเด่น) ส่วนข้อความตายตัวใหม่มีแค่หัวข้อส่วนและแถบชวนสั่ง
- **ห้าม:** รูปสต็อก, ตัวเลขรีวิว, ช่องสมัครรับข่าว, อนิเมชันใหม่, migration ใหม่
- หลังแต่ละ Task ให้ `node scripts/check-theme.mjs`, `npm run lint`, `npm run build` ต้องผ่าน
- **ไม่ commit เอง** จบแล้วหยุดให้เจ้าของร้านตรวจ

## Review Focus

1. **ตัวเขียนลายมือบนมือถือ 360px:** สโลแกนยาวต้องไม่ล้นจอ (ขนาดตัวอักษรตามจอ ตัดบรรทัดได้) (Task 2)
2. **ชิ้นส่วนในแถบเข้มที่เปิดหน้าต่างหรือแผงลอย** (เมนู ☰): แผงอยู่นอกแถบ จึงต้องเป็นสีพื้นสว่าง ไม่มีตัวหนังสือครีมบนพื้นขาว (Task 2)
3. **ร้านยังไม่มีรูป เมนู จุดเด่น หรือรีวิว:** ส่วนนั้นต้องซ่อนหรือแสดงแบบไม่มีรูป ไม่มีกล่องว่าง (Task 3)
4. **รีวิวมีรายการเดียว:** ไม่มีปุ่มเลื่อน (Task 3)
5. **คนที่ยังไม่ล็อกอินกดใส่ตะกร้าจากหน้าแรก:** ใส่ได้ และตอนเปิดตะกร้าระบบขอให้ล็อกอินแล้วพากลับมา (Task 3 ใช้แผงสั่งเดิม)

---

### Task 1: ชุดสี แถบเข้ม ฟอนต์ตัวเขียน และสคริปต์ตรวจ

**Files:** Modify `scripts/check-theme.mjs`, `app/globals.css`, `app/layout.tsx`

**Interfaces:**
- Produces:
  - utility `dark-surface`, `coffee-bean`, `font-script`
  - ตัวแปร `--font-charm` จาก `Charm({ weight: "700", subsets: ["thai", "latin"] })`

- [ ] **Step 1: เทสต์ (RED)**
  - `EXPECTED_TOKENS` ตามตารางพื้นสว่าง
  - `CONTRAST_RULES` ตามข้อ 6 ของสเปก
  - **ข้อใหม่ 2d:** อ่านบล็อก `@utility dark-surface` แล้วตรวจคู่ตามตารางแถบเข้ม และค่าต้องตรงตาราง
  - **themeColor:** `#2b1d14`
- [ ] **Step 2: รันให้ล้ม** Expected: exit 1 สีไม่ตรง ไม่มี `dark-surface` และ themeColor ผิด
- [ ] **Step 3: แก้**
  - **`:root`:** ค่าใหม่ และหัวคอมเมนต์ "ครีมคาราเมล" พร้อมบทบาทของสี
  - **`@utility dark-surface`:** ตั้งตัวแปรตามตาราง แล้ว `background-color: var(--background); color: var(--foreground);`
  - **`@utility coffee-bean`:**
    - วงรี 22×30px สี `#6b4226`
    - `::after` เป็นร่องกลาง `#3a2214`
    - `position: absolute`, `pointer-events: none`
    - หมุนด้วย `rotate: var(--bean-rotate, 25deg)`
  - **ฟอนต์:** `layout.tsx` เพิ่ม Charm ใน className ของ `<html>` และ `@theme inline` เพิ่ม `--font-script: var(--font-charm), cursive`
  - **themeColor:** `#2b1d14`
- [ ] **Step 4: รัน** Expected: ข้อตรวจผ่าน ยกเว้นข้อ 18/19 ที่รอ Task 2 lint และ build ผ่าน

### Task 2: แถบเมนูเข้ม และส่วนบนรูปเต็มจอ

**Files:** Modify `components/site-header.tsx`, `components/home/hero-section.tsx`, `app/globals.css` (ลบ keyframes/utility `shutter-*` และบรรทัดใน reduced-motion), `scripts/check-theme.mjs` (ข้อ 18–19)

- [ ] **Step 1: ข้อตรวจ (RED)**
  - **ข้อ 18:** หน้าแรกต้องมี `font-script` และ `coffee-bean` (เอา `shutter-leaf` ออก)
  - **ข้อ 19:** `via-teak/NN` NN ≥ 85 และตรวจ `dark-surface` ทั้ง foreground, muted-foreground (4.5) และ `gold-light` (3) บน `mix(--teak, #ffffff, NN)`
- [ ] **Step 2: แถบเมนู** `<header>` ใส่ `dark-surface` และพื้น `bg-background/95` จะกลายเป็นน้ำตาลเข้มเอง
- [ ] **Step 3: `HeroSection`**
  - **section:** `dark-surface relative isolate overflow-hidden`
  - **มีรูป:** `heroBackgroundUrl` (fill, `sizes="100vw"`, eager, `fetchPriority="high"`) และชั้นไล่เฉด `bg-linear-to-b from-teak via-teak/85 via-55% to-teak/30 lg:bg-linear-to-r`
  - **ไม่มีรูป:** พื้นเข้มกับ `coffee-bean` 2 เม็ด
  - **หัวข้อ `h1`:**
    - `lead` ใช้ `font-script text-gold-light text-[56px] leading-none sm:text-7xl lg:text-8xl`
    - `accent` ใช้ Anuphan ตัวหนา `text-2xl sm:text-3xl`
    - ทั้งคู่ผ่าน `PhraseText`
  - **ข้อความแนะนำ** `text-muted-foreground` และปุ่ม 2 ปุ่มเดิม
  - **กรอบเนื้อหา:** `page-shell py-20 md:py-28 lg:py-32` ข้อความกว้างไม่เกิน `max-w-xl`
  - **ลบ:** กรอบซุ้ม บานเฟี้ยม และการใช้ `HeroScene` (ไฟล์ภาพวาดยังอยู่ แจ้งเจ้าของร้าน)
- [ ] **Step 4: ตรวจ** Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: ผ่าน

### Task 3: ส่วนอื่นของหน้าแรก

**Files:**
- Create: `components/home/featured-menu-section.tsx`, `components/home/why-us-section.tsx`, `components/home/order-cta-section.tsx`, `components/home/review-carousel.tsx`
- Modify: `components/home/about-section.tsx`, `components/home/reviews-section.tsx`, `app/(shop)/page.tsx`

**Interfaces:**
- `FeaturedMenuSection({ items: MenuItemRow[] })`: 4 รายการแรกที่ `is_available` ใช้ `ProductCard` + `MenuOrderSheet` แบบเดียวกับ `MenuRow` ใน `components/menu/menu-catalog.tsx`
  - **ข้อเสนอ:** ย้าย `MenuRow` ออกมาเป็น `MenuProductCard` แล้วใช้ร่วมกันทั้งสองที่
- `WhyUsSection({ highlights: ShopHighlight[] })`
- `OrderCtaSection({ imageUrl: string | null })`
- `ReviewCarousel({ reviews: ShopReview[] })` client: index, ปุ่ม ก่อนหน้า/ถัดไป `size-11` (มี `aria-label`), "n / total" ใน `aria-live="polite"`

- [ ] **Step 1: เกี่ยวกับร้าน**
  - พื้น `bg-card` แบ่ง 2 คอลัมน์ ข้อความจาก `shop.intro` และรูป `shop.heroImageUrl` (`rounded-2xl` aspect 4/3 `object-cover`)
  - ย้ายจุดเด่นออก และใส่ `coffee-bean` 1 เม็ด
- [ ] **Step 2: เมนูแนะนำ**
  - หน้าแรกเรียก `getMenuItems()` (cached) ด้วย `.catch(() => [])` (เมนูโหลดไม่ได้ = ไม่แสดงส่วนนี้)
  - หัวข้อ "เมนูแนะนำ" ตาราง `grid-cols-2 lg:grid-cols-4` และปุ่ม "ดูเมนูทั้งหมด" ไป `/menu`
- [ ] **Step 3: `WhyUsSection`**
  - หัวข้อ "ทำไมต้องร้านเรา" กล่อง `bg-secondary rounded-2xl` ไอคอนในวงกลมขอบ `border-primary` (ใช้ `HIGHLIGHT_ICONS` เดิม)
  - ว่าง = `null`
- [ ] **Step 4: `OrderCtaSection`**
  - `dark-surface` ข้อความตามสเปก ปุ่ม `size="lg"` "สั่งเลย" ไป `/menu`
  - รูป (ถ้ามี) `rounded-2xl` และ `coffee-bean` 1 เม็ด
- [ ] **Step 5: รีวิว**
  - `ReviewsSection` ตัดบรรทัดค่าเฉลี่ย แสดง `ReviewCarousel`
  - รีวิว 1 รายการ = ไม่มีปุ่ม ไม่มีรีวิว = ข้อความเดิม
- [ ] **Step 6: เรียงหน้าแรก** ส่วนบน → เกี่ยวกับร้าน → เมนูแนะนำ → ทำไมต้องร้านเรา → แถบชวนสั่ง (รูปแรกของแกลเลอรี) → รีวิว → แกลเลอรี → แวะมาที่ร้าน
- [ ] **Step 7: ตรวจ** Run: `node scripts/check-theme.mjs; npm run lint; npm run build` แล้วเปิด `next start` และ curl `/`
  - Expected: 200
  - HTML มีหัวข้อ "เมนูแนะนำ" (ถ้ามีเมนู), "ทำไมต้องร้านเรา", "เริ่มวันดี ๆ ด้วยกาแฟแก้วโปรด"
  - ไม่มี "เฉลี่ย" และไม่มี `shutter-leaf`

### Task 4: แถบหลังร้าน footer ป้ายชื่อในแอดมิน เอกสาร แล้วหยุดให้ตรวจ

**Files:** Modify `components/back-office/back-office-shell.tsx`, `components/site-footer.tsx`, `components/admin/shop-info-form.tsx`, `README.md`

- [ ] **Step 1:** แถบหลังร้านและ footer ใส่ `dark-surface` (คงคลาส `teak` เดิมได้ เพราะค่าเท่ากัน)
- [ ] **Step 2: ป้ายชื่อช่องรูปในแอดมิน**
  - `hero_image_path` → "รูปร้าน (แสดงในส่วนเกี่ยวกับร้าน)"
  - `hero_background_path` → "รูปพื้นหลังส่วนบน (รูปบรรยากาศร้านแนวนอน เต็มจอ)"
- [ ] **Step 3:** README หัวข้อเทคโนโลยีเปลี่ยนเป็นธีม "ครีมคาราเมล" และสเปกสักทองเพิ่มบรรทัดว่าถูกแทนด้วยสเปก 2026-12-13 ครีมคาราเมล
- [ ] **Step 4: ตรวจ** `node scripts/check-theme.mjs; npm run lint; npm run build` ผ่าน แล้ว **STOP ให้เจ้าของร้านตรวจ** ทั้งหน้าแรก (มือถือ/คอม, มีและไม่มีรูปพื้นหลัง), หน้าเมนู, ตะกร้า, หลังร้าน และจอพนักงาน
