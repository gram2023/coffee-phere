# 7.2 หน้าแรกและการ์ดสินค้า "สักทองยามค่ำ" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ส่วนบนของหน้าแรก การ์ดเมนูและเมล็ดกาแฟ ปุ่มเปิดแผงสั่ง และแถบหมวดหมู่ ตรงกับตัวอย่างเวอร์ชัน 2 ทั้งบนมือถือและจอคอม

**Architecture:**
- เพิ่ม 3 ตัวแปรสีที่เอกสารออกแบบกำหนด (ทองอ่อนสำหรับคำเน้น ครามหม้อห้อมสำหรับป้าย) และคลาส `daylight-art` ที่คืนค่าสีกลางวันเดิมให้ภาพวาดเฉพาะในกรอบของมัน ภาพวาดจึงดูเหมือนหน้าต่างที่เปิดไฟ โดยไม่ต้องวาดใหม่
- ส่วนบนทำใหม่ตามเวอร์ชัน 2 (หัวข้อสองบรรทัด กรอบซุ้ม)
- รายการเมนูและเมล็ดเปลี่ยนจากแถวเป็นการ์ดในตาราง ผ่านคอมโพเนนต์ `ProductCard` ตัวเดียวที่ทั้งสองหน้าใช้ร่วมกัน

**Tech Stack:** Next.js 16, Tailwind v4, shadcn/ui, `next/image` (ไม่มี package ใหม่)

**Spec:** `docs/superpowers/specs/2026-12-01-dark-teak-redesign-design.md` (ข้อ 2, 7.1–7.4, 9 ส่วนหน้าแรก/เมนู/เมล็ด, 10 แถว 7.2, 11) · ตัวอย่างที่อนุมัติ: `.superpowers/brainstorm/56-1796135302/content/dark-teak-compare-v1-v2.html` ฝั่งเวอร์ชัน 2

## Global Constraints

- ไม่ติดตั้ง package ใหม่ ไม่เพิ่มส่วนใหม่ในหน้า ไม่เปลี่ยนข้อความจากฐานข้อมูล
- ทองคาราเมล (`primary`) ใช้กับปุ่มหลัก ทองอ่อน (`gold-light`) ใช้กับคำเน้นวลีเดียวในหัวข้อส่วนบน ราคาเป็นสีครีม
- ป้ายครามใช้กับข้อมูลจริงเท่านั้น (ระดับการคั่วของเมล็ด) ไม่มีป้าย "ขายดี"
- มุมโค้ง: การ์ด 16px (`rounded-2xl`), รูปในการ์ด 12px (`rounded-xl`), ปุ่มหมวดหมู่ 10px (`rounded-[10px]`), ป้าย 6px (`rounded-md`), กรอบซุ้มเฉพาะรูปส่วนบน (`rounded-t-full`) ไม่มีเงาบนการ์ด
- ปุ่มหลัก 52px (`size="lg"`), ปุ่มในการ์ด 44px (`h-11`)
- ห้าม: ลูกศร ↗, ตัวเลขรีวิวปลอม, ป้ายลอยกระจกฝ้า, การ์ดเหลื่อม, อีโมจิ
- หลังแต่ละ Task: `node scripts/check-theme.mjs`, `npm run lint`, `npm run build` ต้องผ่าน
- **ไม่ commit เอง** จบแผนแล้วหยุดให้เจ้าของร้านตรวจ

## Review Focus

1. **ชื่อสินค้าหรือคำอธิบายยาว** ในการ์ด 2 คอลัมน์บนมือถือ 360px ต้องตัดบรรทัดไม่ล้น ราคาและปุ่มต้องอยู่ล่างสุดของการ์ดตรงกันทั้งแถว (Task 3)
2. **ไม่มีรูป:** สินค้าที่ยังไม่มีรูปต้องเห็นไอคอนสำรองเต็มกรอบ และหน้าแรกที่ยังไม่มีรูปส่วนบนต้องเห็นภาพวาดในกรอบซุ้มด้วยสีกลางวัน (Task 2, 4)
3. **สโลแกนวลีเดียว (ไม่มีช่องว่าง)** ต้องไม่มีบรรทัดคำเน้น ส่วนสโลแกนหลายช่องว่าง คำเน้นคือส่วนหลังช่องว่างสุดท้าย (Task 2)
4. **สินค้าหมด:** ไม่มีปุ่มสั่ง มีข้อความ "หมดชั่วคราว" หรือ "หมด" ชัดเจน และการ์ดยังสูงเท่าเพื่อนในแถว (Task 3)
5. **แถบหมวดหมู่:** ยังติดอยู่ใต้แถบเมนูตอนเลื่อน กดแล้วเลื่อนไปหมวดนั้นได้ ปุ่มสูง 44px (Task 3)

## File Structure

| ไฟล์ | หน้าที่ในแผนนี้ |
|---|---|
| `app/globals.css` | ตัวแปร `--gold-light`, `--indigo`, `--indigo-foreground` + `@theme` + `@utility daylight-art` |
| `scripts/check-theme.mjs` | เพิ่มค่าที่คาดและคู่ contrast ของตัวแปรใหม่ |
| `components/home/hero-section.tsx` | ส่วนบนแบบเวอร์ชัน 2 |
| `components/catalog/product-card.tsx` (ใหม่) | การ์ดสินค้า ใช้ร่วมกันระหว่างเมนูและเมล็ด |
| `components/catalog/product-thumb.tsx` | รับ `className`/`sizes` เพื่อใช้เป็นรูปในการ์ด (ขนาดเดิมยังเป็นค่าตั้งต้น ใช้ต่อในหลังร้านและตะกร้า) |
| `components/menu/menu-catalog.tsx`, `components/beans/bean-catalog.tsx` | เปลี่ยนแถวเป็นตารางการ์ด |
| `components/menu/menu-order-sheet.tsx`, `components/beans/bean-order-sheet.tsx` | ปุ่มเปิดแผงเป็น "ใส่ตะกร้า" เต็มความกว้างการ์ด |
| `components/catalog/category-nav.tsx` | ปุ่มหมวดหมู่มุม 10px |
| `components/home/gallery-section.tsx`, `components/home/visit-section.tsx` | ใส่ `daylight-art` ให้ภาพวาดสำรอง |

---

### Task 1: ตัวแปรสีใหม่และคลาส daylight-art

**Files:** Modify `app/globals.css`, `scripts/check-theme.mjs`

**Interfaces:**
- Produces: utility `text-gold-light`, `bg-indigo`, `text-indigo-foreground` และคลาส `daylight-art` (ใส่ที่ `<svg>` หรือกรอบของภาพวาด แล้วตัวแปร `--background --card --muted --primary --secondary --shutter --teak --teak-gold` ข้างในจะเป็นค่ากลางวัน)

- [ ] **Step 1: เพิ่มในสคริปต์ตรวจก่อน (RED)**
  - ค่าที่คาด: `--gold-light #e2bd8a`, `--indigo #34487f`, `--indigo-foreground #e3e8f7`
  - contrast ≥ 4.5: `gold-light` บน `background`, `indigo-foreground` บน `indigo`
- [ ] **Step 2: รันให้ล้ม**
  Run: `node scripts/check-theme.mjs` · Expected: exit 1 แจ้งว่าไม่มี `--gold-light`, `--indigo`, `--indigo-foreground` และ contrast 2 คู่ตรวจไม่ได้
- [ ] **Step 3: เพิ่มใน `globals.css`**
  - ใน `:root`: ค่า 3 ตัวข้างบน
  - ใน `@theme inline`: `--color-gold-light`, `--color-indigo`, `--color-indigo-foreground`
  - ต่อท้ายไฟล์: `@utility daylight-art` ตั้งค่า `--background:#faf6f2; --card:#fffdfb; --muted:#f2e9e2; --primary:#2f5d50; --secondary:#f4e1dc; --shutter:#2f5d50; --teak:#3b2418; --teak-gold:#b0743a;` พร้อมคอมเมนต์ว่าเป็นชุดสีกลางวันเดิมสำหรับภาพวาดเท่านั้น
- [ ] **Step 4: รันให้ผ่าน**
  Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: `theme ok`, lint และ build ผ่าน

### Task 2: ส่วนบนของหน้าแรกแบบเวอร์ชัน 2

**Files:** Modify `components/home/hero-section.tsx`

**Interfaces:**
- Consumes: `text-gold-light`, `daylight-art` (Task 1)
- Produces: ไม่มี

- [ ] **Step 1: `splitTagline(tagline: string): { lead: string; accent: string | null }`** ฟังก์ชันในไฟล์เดียวกัน แยกที่ช่องว่างสุดท้ายหลัง trim ถ้าไม่มีช่องว่างได้ `accent: null`
- [ ] **Step 2: จัด section ใหม่**
  - **section:** `bg-background`; กรอบเนื้อหา `page-shell grid items-center gap-10 py-10 md:py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-20`
  - **h1 (Anuphan ตัวหนา):** `text-[34px] font-bold leading-tight sm:text-5xl lg:text-[54px]`
    - บรรทัดแรก `lead`
    - บรรทัดที่สอง (ถ้ามี) `accent` ด้วย `font-heading font-semibold text-gold-light`
    - ทั้งสองบรรทัดผ่าน `<PhraseText>` เดิม
  - **ข้อความแนะนำ:** `heroText` สี `text-muted-foreground`, `max-w-xl`, `sm:text-lg`
  - **ปุ่ม:** "ดูเมนูกาแฟ" เป็น `size="lg"` สีทอง "เลือกซื้อเมล็ดกาแฟ" เป็น `size="lg" variant="outline"` เอา className ความสูง/ตัวหนังสือที่ซ้ำกับ size ออก บนมือถือวางซ้อนกันเต็มความกว้าง
  - **กรอบซุ้ม:** `mx-auto w-full max-w-[320px] lg:max-w-[360px]` ข้างในเป็น `relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-2xl border-2 border-primary bg-secondary`
    - รูป: ใช้ `next/image` แบบเดิม (eager, `fetchPriority="high"`) แต่ `sizes="(min-width: 1024px) 360px, 320px"`
    - ไม่มีรูป: `<HeroScene className="daylight-art h-full w-full" />`
- [ ] **Step 3: lint + build + ดูโครงที่ render**
  Run: `npm run lint; npm run build` แล้วเปิด `npx next start -p 3126` (จำกัด 60 วินาที) แล้ว curl `/`
  Expected: build ผ่าน และ `<h1 id="hero-title">` มีสอง `<span` ที่มีคลาส `block` (หรือหนึ่งถ้าสโลแกนไม่มีช่องว่าง) อันที่สองมี `text-gold-light`

### Task 3: การ์ดสินค้า แผงสั่ง และแถบหมวดหมู่

**Files:**
- Create: `components/catalog/product-card.tsx`
- Modify: `components/catalog/product-thumb.tsx`, `components/menu/menu-catalog.tsx`, `components/beans/bean-catalog.tsx`, `components/menu/menu-order-sheet.tsx:86`, `components/beans/bean-order-sheet.tsx:66`, `components/catalog/category-nav.tsx`

**Interfaces:**
- Consumes: `bg-indigo text-indigo-foreground` (Task 1)
- Produces:
  - `ProductThumb({ src, kind, className?, sizes? })`: `className` ต่อท้ายคลาสเดิม `sizes` ตั้งต้น `"64px"`
  - `ProductCard({ imageUrl: string | null; kind: "drink" | "bean"; name: string; tag?: string; children?: ReactNode; price: string; action: ReactNode; dimmed?: boolean })` เป็น server component

- [ ] **Step 1: `ProductThumb`** เพิ่ม `className?` (ผ่าน `cn`) และ `sizes?` โดยไม่เปลี่ยนหน้าตาเดิม (ยังใช้ในหลังร้านและตะกร้า)
- [ ] **Step 2: `ProductCard`**
  - **การ์ด:** `<li className="flex flex-col rounded-2xl border border-border bg-card p-3">`
  - **รูป:** `ProductThumb` ด้วย `className="aspect-[4/3] size-auto w-full rounded-xl"` และ `sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw"` ถ้า `dimmed` ให้ใส่ `opacity-60` ที่รูป
  - **ชื่อ:** `<h3 className="mt-3 text-base font-semibold leading-snug">` ตามด้วย `tag` เป็น `<span className="ml-1.5 inline-block rounded-md bg-indigo px-2 py-0.5 align-middle text-xs font-medium text-indigo-foreground">`
  - **รายละเอียด:** `children` ใน `div` ที่ `mt-1 space-y-1 text-sm text-muted-foreground`
  - **ท้ายการ์ด:** `mt-auto flex flex-col gap-2 pt-3` มีราคา `text-lg font-semibold tabular-nums` (สีครีม) แล้วตามด้วย `action`
- [ ] **Step 3: หน้าเมนู** `MenuRow` เป็น `ProductCard`
  - **ตาราง:** `<ul>` ของแต่ละหมวดเป็น `mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4`
  - **รายละเอียด:**
    - คำอธิบาย `line-clamp-2`
    - บรรทัดแบบที่มีขาย ใช้ข้อความเดียว `options.map(o => \`${o.label} ${o.price}\`).join(" / ")` แทนป้ายแคปซูลเดิม
  - **ราคา:** `priceRangeLabel(options)`
  - **ปุ่ม:** `<MenuOrderSheet …/>` ถ้าหมดให้เป็น `<p>` "หมดชั่วคราว" (ไอคอน `Ban`) แทนปุ่ม และ `dimmed`
- [ ] **Step 4: หน้าเมล็ด** `BeanRow` เป็น `ProductCard`
  - **ตาราง:** แบบเดียวกับหน้าเมนู
  - **ป้าย:** `tag={ROAST_LABELS[bean.roast_level]}`
  - **รายละเอียด:**
    - "{ชนิด} {แหล่งปลูก} ถุงละ … กรัม"
    - กลิ่นรส (`line-clamp-2`)
    - ถ้าใกล้หมดเป็น "เหลือ N ถุง" (ไอคอน `CircleAlert`)
  - **ราคา:** `formatBaht(bean.price)`
  - **ปุ่ม:** `<BeanOrderSheet …/>` ถ้าหมดเป็น "หมด" และ `dimmed`
  - เอา `RoastScale` ออกจากการ์ด (ข้อมูลเดียวกับป้าย) ถ้าเหลือไม่มีที่ใช้ ให้คงไฟล์ไว้แล้วรายงานเจ้าของร้าน (ห้ามลบเอง)
- [ ] **Step 5: ปุ่มเปิดแผงสั่ง** ทั้งสองไฟล์เปลี่ยน `<Button className="h-11 px-5 text-sm">สั่ง</Button>` เป็น `<Button className="h-11 w-full text-base">ใส่ตะกร้า</Button>`
- [ ] **Step 6: แถบหมวดหมู่** `rounded-full` เป็น `rounded-[10px]`
- [ ] **Step 7: ตรวจ**
  Run: `node scripts/check-theme.mjs; npm run lint; npm run build`
  Expected: `theme ok` (ปุ่มทั้งหมดสูง ≥ 44px) lint และ build ผ่าน และ `grep -rn "PriceLine" components/menu components/beans` ไม่พบ (การ์ดไม่ใช้เส้นจุดนำสายตาแล้ว)

### Task 4: ภาพวาดสำรองใช้สีกลางวัน แล้วตรวจทั้งหมด

**Files:** Modify `components/home/gallery-section.tsx:35`, `components/home/visit-section.tsx:107`

- [ ] **Step 1:** ใส่ `daylight-art` ใน className ของ `<GalleryScene …>` และ `<MapSketch …>`
- [ ] **Step 2: ตรวจ**
  Run: `node scripts/check-theme.mjs; npm run lint; npm run build` แล้วเปิด `npx next start -p 3126` และ curl `/`
  Expected: ผ่านทั้งหมด หน้าแรก 200 และ HTML มี `daylight-art` อย่างน้อยหนึ่งจุดถ้ายังไม่มีรูปของร้าน (ถ้ามีรูปครบ ภาพวาดจะไม่แสดง ถือว่าผ่าน)
- [ ] **Step 3: STOP ให้เจ้าของร้านตรวจ (ห้าม commit เอง)** รายการตรวจ (ครอบคลุม Review Focus):
  - **หน้าแรก มือถือ 360px และจอคอม:** หัวข้อสองบรรทัด คำเน้นสีทองอ่อน กรอบซุ้มขอบทอง ปุ่มใหญ่ ถ้ายังไม่มีรูปต้องเห็นภาพวาดสีกลางวันในซุ้ม
  - **หน้าเมนูและเมล็ด:** มือถือ 2 คอลัมน์ จอคอม 4 คอลัมน์ ชื่อยาวไม่ล้น ราคาและปุ่มตรงกันทั้งแถว ป้ายครามบอกระดับการคั่ว สินค้าหมดไม่มีปุ่ม
  - **กด "ใส่ตะกร้า":** แผงสั่งเปิดและสั่งได้เหมือนเดิม
  - **แถบหมวดหมู่:** ติดอยู่ตอนเลื่อน และกดแล้วไปหมวดนั้น
  - commit เมื่อเจ้าของร้านสั่ง แล้วเขียนแผน 7.3 ต่อ
