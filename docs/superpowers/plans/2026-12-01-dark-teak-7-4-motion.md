# 7.4 อนิเมชัน "สักทองยามค่ำ" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** อนิเมชัน 4 อย่างตามสเปกข้อ 8 ทุกอันบอกอะไรบางอย่าง และนิ่งทันทีเมื่อตั้ง "ลดการเคลื่อนไหว"
1. บานเฟี้ยมเปิดที่รูปส่วนบน
2. ตะกร้าเด้งเมื่อใส่ของ
3. สถานะออร์เดอร์ค่อย ๆ จางเข้าเมื่อเปลี่ยน
4. การ์ดสว่างขึ้นตอนชี้

**Architecture:**
- **บานเฟี้ยมและตะกร้าเด้ง:** keyframes CSS ใน `globals.css` ใช้ transform/opacity เท่านั้น
- **ข้อความยืนยันในแผงสั่งและสถานะออร์เดอร์:** ใช้ `tw-animate-css` ที่มีอยู่ (`animate-in fade-in`) ผ่าน `motion-safe:`
- **ตะกร้าเด้งเฉพาะตอนลูกค้าใส่ของ:** ตัวนับ `addedTick` ใน `use-cart` เพิ่มเมื่อ `add()` ทำให้จำนวนเพิ่ม (เปิดหน้าใหม่ที่มีของในตะกร้าอยู่แล้วจะไม่เด้ง)
- **สถานะจางเข้าเฉพาะตอนเปลี่ยน:** คอมโพเนนต์เล็ก `FadeOnChange` จำค่าก่อนหน้า (โหลดหน้าครั้งแรกไม่จาง)
- **กันถอยหลัง:** ข้อตรวจใหม่ใน `check-theme`
  - keyframes ทุกอันใช้ได้แค่ transform/opacity
  - utility ที่มี `animation:` ต้องอยู่ในบล็อก reduced-motion
  - `animate-in` นอก `components/ui` ต้องขึ้นต้นด้วย `motion-safe:`

**Tech Stack:** Next.js 16, Tailwind v4, `tw-animate-css` (มีอยู่แล้ว ไม่มี package ใหม่)

**Spec:** `docs/superpowers/specs/2026-12-01-dark-teak-redesign-design.md` (ข้อ 8 ทั้งหมด, 10 แถว 7.4, 11)

## Global Constraints

- transform/opacity เท่านั้น ทุกอันมีสถานะสุดท้ายทันทีใน `@media (prefers-reduced-motion: reduce)`
- **ห้าม:**
  - ซ่อนแล้วค่อยโผล่ตอนเลื่อน
  - ตัวหนังสือวิ่ง
  - ขยับวนไม่หยุด
  - ซ่อนตัวหนังสือส่วนบนระหว่างรอ
- **บานเฟี้ยมเปิด:** จุดเด่นจุดเดียวของเว็บ ประมาณ 0.8 วินาที ครั้งเดียวต่อการเปิดหน้า
- **การ์ด:** ตอนชี้สว่างขึ้นเล็กน้อย ไม่ขยาย ไม่หมุน
- ของเดิมคงไว้: แผงเลื่อน/หน้าต่าง (`tw-animate-css`) ตราปั๊มบนจอพนักงาน ปุ่มยุบ 1px
- หลังแต่ละ Task: `node scripts/check-theme.mjs`, `npm run lint`, `npm run build` ต้องผ่าน
- **ไม่ commit เอง** จบแผนแล้วหยุดให้เจ้าของร้านตรวจ

## Review Focus

1. **เปิดหน้าใหม่ขณะมีของในตะกร้า:** ตัวเลขต้องไม่เด้ง เด้งเฉพาะตอนกดใส่ตะกร้าแล้วจำนวนเพิ่ม และกดใส่ซ้ำต้องเด้งซ้ำทุกครั้ง (Task 2)
2. **ตั้ง "ลดการเคลื่อนไหว" (Windows: Settings → Accessibility → Visual effects → Animation effects ปิด):** ไม่มีบานเฟี้ยม ไม่เด้ง ไม่จาง เห็นสถานะสุดท้ายทันที (Task 1–3)
3. **หน้าแรกบนมือถือช้า:** ตัวหนังสือและปุ่มส่วนบนแสดงทันที ไม่รออนิเมชัน บานเฟี้ยมไม่บังการกดปุ่ม (Task 1)
4. **หน้าออร์เดอร์โหลดครั้งแรก:** ป้ายสถานะไม่จาง จางเฉพาะตอนร้านเปลี่ยนสถานะขณะเปิดหน้าค้างไว้ (Task 3)
5. **ภาพวาดสำรอง (ยังไม่มีรูปส่วนบน):** บานเฟี้ยมเปิดออกแล้วเห็นภาพวาดเต็ม ไม่มีเศษบานค้าง (Task 1)

## File Structure

| ไฟล์ | หน้าที่ในแผนนี้ |
|---|---|
| `scripts/check-theme.mjs` | ข้อตรวจ 15–18 |
| `app/globals.css` | keyframes + utility `shutter-leaf-left/right`, `cart-bump` + บล็อก reduced-motion |
| `components/home/hero-section.tsx` | บานเฟี้ยมสองบานในกรอบซุ้ม |
| `components/cart/use-cart.ts` | `addedTick` |
| `components/cart/cart-nav-link.tsx` | ตัวเลขเด้ง |
| `components/menu/menu-order-sheet.tsx`, `components/beans/bean-order-sheet.tsx` | ข้อความ "ใส่ลงตะกร้าแล้ว" จางเข้า |
| `components/catalog/product-card.tsx` | การ์ดสว่างขึ้นตอนชี้ |
| `components/orders/fade-on-change.tsx` (ใหม่) | จางเข้าเมื่อค่าเปลี่ยน |
| `app/(shop)/orders/[id]/page.tsx:40` | ป้ายสถานะใช้ `FadeOnChange` |

---

### Task 1: ข้อตรวจการเคลื่อนไหว และบานเฟี้ยมเปิด

**Files:** Modify `scripts/check-theme.mjs`, `app/globals.css`, `components/home/hero-section.tsx`

**Interfaces:**
- Produces: utility `shutter-leaf-left`, `shutter-leaf-right`, `cart-bump` (Task 2 ใช้ `cart-bump`)

- [ ] **Step 1: เพิ่มข้อตรวจ (RED)**
  - **ข้อ 15:** ทุกบล็อก `@keyframes` ใน `globals.css` มีแต่ `transform` และ `opacity` (ของตราปั๊มเดิมผ่านอยู่แล้ว)
  - **ข้อ 16:** ทุก `@utility <ชื่อ>` ที่มี `animation:` ต้องมี `.<ชื่อ>` อยู่ในบล็อก `@media (prefers-reduced-motion: reduce)`
  - **ข้อ 17:** ใน `.tsx` นอก `components/ui` คำว่า `animate-in` ต้องมี `motion-safe:` นำหน้าเสมอ
  - **ข้อ 18 (มีของครบ):**
    - `hero-section.tsx` มี `shutter-leaf-left` และ `shutter-leaf-right`
    - `cart-nav-link.tsx` มี `cart-bump`
    - `orders/[id]/page.tsx` มี `FadeOnChange`
    - `product-card.tsx` มี `hover:bg-secondary/60`
- [ ] **Step 2: รันให้ล้ม**
  Run: `node scripts/check-theme.mjs` · Expected: exit 1 เฉพาะข้อ 18 ทั้ง 4 ไฟล์ (ข้อ 15–17 ผ่านกับโค้ดปัจจุบัน ยืนยันว่ากฎไม่ล้มของเดิมผิด ๆ)
- [ ] **Step 3: `globals.css`**
  - **`@keyframes shutter-open-left`:** `to { transform: perspective(900px) rotateY(-100deg); opacity: 0; }`
  - **`shutter-open-right`:** เหมือนกันแต่ `rotateY(100deg)`
  - **`@utility shutter-leaf-left` / `shutter-leaf-right`:**
    - ลายบานเกล็ดไม้ `background: repeating-linear-gradient(to bottom, var(--teak) 0 9px, var(--border) 9px 11px)`
    - `transform-origin` ซ้าย / ขวา
    - `animation: shutter-open-left|right 800ms cubic-bezier(0.6, 0, 0.2, 1) 150ms both`
  - **`@keyframes cart-bump`:** `50% { transform: scale(1.35); }`
  - **`@utility cart-bump`:** `animation: cart-bump 400ms ease-out`
  - **บล็อก reduced-motion เพิ่ม:** `.shutter-leaf-left, .shutter-leaf-right { display: none; }` และ `.cart-bump { animation: none; }`
- [ ] **Step 4: `hero-section.tsx`** ในกล่องกรอบซุ้ม ต่อจากรูป/ภาพวาด:
  - `<div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">`
  - ข้างในเป็น `<span className="shutter-leaf-left h-full w-1/2 border-r border-border" />` และ `<span className="shutter-leaf-right h-full w-1/2 border-l border-border" />`
- [ ] **Step 5: รัน**
  Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: ข้อ 18 เหลือ 3 ไฟล์ (cart-nav-link, orders/[id], product-card) lint และ build ผ่าน และ CSS ที่ build มี `.shutter-leaf-left` ภายใน `@media (prefers-reduced-motion:reduce)`

### Task 2: ตะกร้าเด้ง ข้อความยืนยันจางเข้า การ์ดสว่างขึ้น

**Files:** Modify `components/cart/use-cart.ts`, `components/cart/cart-nav-link.tsx`, `components/menu/menu-order-sheet.tsx:96`, `components/beans/bean-order-sheet.tsx` (div ครอบ `FormMessage tone="success"`), `components/catalog/product-card.tsx`

**Interfaces:**
- Consumes: utility `cart-bump` (Task 1)
- Produces: `useCart()` คืน `addedTick: number` เพิ่ม (0 ตอนโหลดหน้า เพิ่ม 1 ทุกครั้งที่ `add()` ทำให้ `cartCount` เพิ่ม)

- [ ] **Step 1: `use-cart.ts`**
  - ตัวแปรระดับไฟล์ `let addedTick = 0`
  - ใน `add()`: อ่านตะกร้าก่อน แล้วถ้า `cartCount(result.lines) > cartCount(ก่อน)` ให้เพิ่ม `addedTick` **ก่อน** `writeCart` (ผู้ฟังจะเห็นค่าใหม่)
  - `useCart()` เพิ่ม `addedTick: useSyncExternalStore(subscribe, () => addedTick, () => 0)`
- [ ] **Step 2: `cart-nav-link.tsx`** ป้ายตัวเลขใส่ `key={addedTick}` และ `cn(…, addedTick > 0 && "cart-bump")` (เปลี่ยน key ทำให้อนิเมชันเริ่มใหม่ทุกครั้ง)
- [ ] **Step 3: แผงสั่งทั้งสองไฟล์** div ที่ครอบข้อความ "ใส่ … ลงตะกร้าแล้ว" เพิ่ม `motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300`
- [ ] **Step 4: `product-card.tsx`** `<li>` เพิ่ม `transition-colors hover:bg-secondary/60`
- [ ] **Step 5: รัน**
  Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: ข้อ 18 เหลือ `orders/[id]` lint และ build ผ่าน

### Task 3: สถานะออร์เดอร์จางเข้าเมื่อเปลี่ยน

**Files:** Create `components/orders/fade-on-change.tsx` · Modify `app/(shop)/orders/[id]/page.tsx:40`

**Interfaces:**
- Produces: `FadeOnChange({ value: string; className?: string; children: ReactNode })` เป็น client component render เป็น `<p>`

- [ ] **Step 1: `fade-on-change.tsx`**
  - จำค่าก่อนหน้าแบบ "ปรับ state ระหว่าง render" ตามเอกสาร React (`useState(value)` + ตัวนับการเปลี่ยน ห้ามเขียน ref ระหว่าง render)
  - render `<p key={value} className={cn(className, changes > 0 && "motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500")}>`
- [ ] **Step 2: หน้าออร์เดอร์** แทน `<p className="mt-4 inline-flex rounded-full bg-secondary px-4 py-1.5 font-medium">` ด้วย `<FadeOnChange value={order.status} className="(คลาสเดิม)">` ข้อความเดิม
- [ ] **Step 3: รัน**
  Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: `theme ok` lint และ build ผ่าน

### Task 4: ตรวจทั้งหมด แล้วหยุดให้ตรวจ

- [ ] **Step 1: ตรวจหน้าแรก**
  Run: `npx next start -p 3126` (จำกัด 60 วินาที) curl `/`
  Expected:
  - 200
  - HTML มี `shutter-leaf-left` และ `shutter-leaf-right` อยู่ใน `aria-hidden="true"`
  - ข้อความ `<h1 id="hero-title">` อยู่ใน HTML ตั้งแต่แรก (ไม่ต้องรอ JavaScript)
- [ ] **Step 2: STOP ให้เจ้าของร้านตรวจ (ห้าม commit เอง)** รายการตรวจ (ครอบคลุม Review Focus):
  - **หน้าแรกบนมือถือ:** บานเฟี้ยมสองบานเปิดออกครั้งเดียว ตัวหนังสือและปุ่มกดได้ทันที
  - **ใส่ตะกร้า:** ข้อความยืนยันเลื่อนขึ้นจางเข้า ตัวเลขตะกร้าเด้ง
    - รีเฟรชหน้าแล้วตัวเลขต้องไม่เด้ง
    - ตอนเด้ง แถบเมนูอยู่ใต้ฉากหลังมืดของแผงสั่ง จะเห็นชัดตอนปิดแผง
  - **หน้าออร์เดอร์:** เปิดค้างไว้ แล้วให้ร้านกดเปลี่ยนสถานะ ป้ายสถานะจางเข้า
  - **การ์ดเมนูบนคอม:** ชี้แล้วสว่างขึ้นเล็กน้อย
  - **ตั้ง "ลดการเคลื่อนไหว":** ทุกอย่างนิ่ง เห็นผลทันที
  - commit เมื่อเจ้าของร้านสั่ง แล้วตรวจทั้งเว็บด้วย `audit-ai-design-slop` (สเปกข้อ 10)
