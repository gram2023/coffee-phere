# ตัวเลขออร์เดอร์แบบตะกร้า Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** หัวคอลัมน์บนจอพนักงานและแท็บ "จอออร์เดอร์" ในแถบหลังร้านมีตัวเลขวงกลมแบบตะกร้าที่เด้งเมื่อจำนวนเพิ่ม

**Architecture:**
- ชิ้นส่วนกลาง `CountBadge` จำจำนวนก่อนหน้าแล้วเด้งด้วยคลาส `cart-bump` เดิม
- จอพนักงานส่งจำนวนที่มีอยู่แล้ว
- แท็บหลังร้านใช้ `PendingSlipBadge` นับสลิปรอตรวจเองแบบสดผ่าน `subscribeWithAuth`

**Tech Stack:** Next.js 16, Supabase Realtime (ไม่มี package ใหม่)

**Spec:** `docs/superpowers/specs/2026-12-12-staff-order-count-badges-design.md`

## Global Constraints

- **วงกลม:** `bg-shutter text-shutter-foreground` เหมือนตะกร้า เกิน 99 แสดง "99+" และเป็น 0 ไม่แสดง
- **เด้ง:** เฉพาะตอนจำนวนเพิ่มระหว่างเปิดหน้า ไม่เด้งตอนเปิดหน้า ใช้ `cart-bump` (มีบล็อก reduced-motion อยู่แล้ว)
- **ตัวเลขเป็นข้อความที่อ่านได้** ตามด้วยหน่วยที่ตาไม่เห็น (`sr-only`)
- **แท็บหลังร้าน:** นับ `orders.status = 'paid'` ผ่าน RLS เดิม แสดงที่แท็บ `/staff` เท่านั้น
- หลังแต่ละ Task ให้ `node scripts/check-theme.mjs`, `npm run lint`, `npm run build` ต้องผ่าน
- **ไม่ commit เอง**

## Review Focus

1. **เปิดหน้าจอพนักงานที่มีออร์เดอร์ค้างอยู่:** ตัวเลขต้องไม่เด้งตอนเปิด (เด้งเฉพาะตอนเพิ่มขึ้น) (Task 1)
2. **ออร์เดอร์ย้ายคอลัมน์** (รับสลิป → กำลังทำ): คอลัมน์ที่เพิ่มต้องเด้ง ส่วนคอลัมน์ที่ลดต้องไม่เด้ง (Task 1)
3. **เน็ตหลุดหรือพับจอ:** กลับมาที่แท็บแล้วตัวเลขในแถบหลังร้านต้องนับใหม่ (Task 2)
4. **พนักงาน (ไม่มีแถบแท็บ):** ต้องไม่สร้างช่องฟังสดที่ไม่ได้ใช้ (Task 2 แสดงเฉพาะในแถบแท็บ ซึ่งพนักงานไม่มี)
5. **จอ "ลดการเคลื่อนไหว":** ตัวเลขเปลี่ยนโดยไม่เด้ง (มีอยู่แล้วใน check-theme ข้อ 16)

---

### Task 1: `CountBadge` และหัวคอลัมน์บนจอพนักงาน

**Files:**
- Create: `components/staff/count-badge.tsx`
- Modify: `components/staff/staff-board.tsx` (ปุ่มเลือกคอลัมน์บนมือถือ และ `h2` ของคอลัมน์)
- Test: `.superpowers/sdd/<workspace>/badge.test.mjs` (ชั่วคราว)

**Interfaces:**
- Produces:
  - `CountBadge({ count: number; unit: string; className?: string })` client component
  - `countText(count: number): string` อยู่ในไฟล์เดียวกัน ไม่ export ให้ใครใช้ แต่เทสต์ดึงไปตรวจ

- [ ] **Step 1: เทสต์ (RED)**
  - `countText(1) === "1"`, `countText(99) === "99"`, `countText(100) === "99+"`
  - `staff-board.tsx` ใช้ `<CountBadge` และไม่มี `({column.orders.length})` กับเลขสีเทาเดิม (`rounded-full bg-secondary px-2.5`)
- [ ] **Step 2: รันให้ล้ม** Expected: FAIL (ยังไม่มีไฟล์)
- [ ] **Step 3: เขียน**
  - **`CountBadge`:**
    - `count <= 0` ไม่ render อะไร
    - จำค่าก่อนหน้าแบบปรับ state ระหว่าง render (`useState(count)` + ตัวนับ `bumps` เพิ่มเมื่อ `count > previous`)
    - `<span key={bumps} className={cn("inline-grid min-w-6 place-items-center rounded-full bg-shutter px-1.5 text-xs font-semibold leading-6 text-shutter-foreground tabular-nums", bumps > 0 && "cart-bump", className)}>`
    - ข้างในเป็น `{countText(count)}<span className="sr-only"> {unit}</span>`
  - **จอพนักงาน:**
    - ปุ่มมือถือเปลี่ยน `({n})` เป็น `<CountBadge count={…} unit="รายการ" />`
    - `h2` เปลี่ยน span เลขเทาเป็น `<CountBadge … unit="รายการ" />`
- [ ] **Step 4: รันให้ผ่าน** Run: `node --test <test>; node scripts/check-theme.mjs; npm run lint` · Expected: ผ่าน

### Task 2: ตัวเลขที่แท็บ "จอออร์เดอร์"

**Files:**
- Create: `components/back-office/pending-slip-badge.tsx`
- Modify: `components/back-office/back-office-tabs.tsx`

**Interfaces:**
- Consumes: `CountBadge` (Task 1), `subscribeWithAuth`, `createBrowserSupabase`
- Produces: `PendingSlipBadge()` client component (ไม่มี props)

- [ ] **Step 1: `PendingSlipBadge`**
  - **นับ:** `supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "paid")` แล้ว `setCount(count ?? 0)` (ถ้า error เก็บค่าเดิมไว้)
  - **นับเมื่อไร:**
    - ตอน mount
    - ตอนช่องฟังได้ `SUBSCRIBED`
    - ตอนมี `postgres_changes` ใน `orders` (รวมด้วย timer 300ms)
    - ตอน `visibilitychange` กลับมาเห็นหน้า
  - **ชื่อช่องไม่ซ้ำ** แบบจอพนักงาน และ cleanup ครบ (timer, listener, unsubscribe)
  - render `<CountBadge count={count} unit="สลิปรอตรวจ" />`
- [ ] **Step 2: แท็บ**
  - ลิงก์ที่ `item.href === "/staff"` ใส่ `<PendingSlipBadge />` ต่อท้าย label
  - ลิงก์เปลี่ยนเป็น `gap-2`
- [ ] **Step 3: ตรวจ** Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: ผ่าน
- [ ] **Step 4: STOP ให้เจ้าของร้านตรวจ (ห้าม commit เอง)**
  - แอดมินเปิด `/admin/menu` ค้างไว้ อีกเครื่องสั่งและแนบสลิป: แท็บ "จอออร์เดอร์" ขึ้นเลขและเด้ง
  - เปิด `/staff`: หัวคอลัมน์มีวงกลมเลข
    - รับสลิปแล้ว "กำลังทำ" เด้งเพิ่ม และ "รอตรวจสลิป" ลดลงโดยไม่เด้ง
  - รีเฟรชหน้า ตัวเลขต้องไม่เด้ง
