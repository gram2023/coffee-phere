# ลบออร์เดอร์ที่ยกเลิกแล้วออกจาก "ออร์เดอร์ของฉัน" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ออร์เดอร์สถานะ "ยกเลิกแล้ว" ในหน้า `/orders` มีปุ่ม "ลบ" ที่ยืนยันแล้วซ่อนออร์เดอร์นั้นจากรายการของลูกค้า โดยข้อมูลของร้านไม่หาย

**Architecture:**
- **ฐานข้อมูล:** คอลัมน์ `orders.hidden_by_customer` + ฟังก์ชัน security definer `hide_my_order` (แบบเดียวกับ `cancel_my_order`)
- **ฝั่งเว็บ:** server action `hideMyOrder` เรียกฟังก์ชันนั้น และ `getMyOrders()` กรองออร์เดอร์ที่ซ่อนแล้วออก
- **หน้ารายการ:** ปุ่มอยู่ข้างลิงก์ในกรอบการ์ดเดียวกัน

**Tech Stack:** Next.js 16 server actions, Supabase RPC, shadcn AlertDialog (ไม่มี package ใหม่)

**Spec:** `docs/superpowers/specs/2026-12-11-hide-cancelled-orders-design.md`

## Global Constraints

- **ลบได้เฉพาะ `cancelled`:**
  - ลูกค้าลบได้เฉพาะออร์เดอร์ของตัวเอง
  - ไม่ให้ลูกค้าแก้ตาราง `orders` ตรง ๆ
- **ข้อมูลร้านไม่เปลี่ยน:** หน้าแอดมิน หน้าสรุป และจอพนักงานยังเห็นทุกออร์เดอร์
- **ปุ่ม:** สูง ≥ 44px ไม่ใช่สีทอง และต้องผ่าน `node scripts/check-theme.mjs`
- **migration ใหม่:** `supabase/migrations/0006_hide_cancelled_orders.sql` รันซ้ำได้
- หลังแต่ละ Task ให้ `npm run lint` และ `npm run build` ต้องผ่าน
- **ไม่ commit เอง**

## Review Focus

1. **ออร์เดอร์ของคนอื่นหรือที่ยังไม่ยกเลิก:** ฟังก์ชันต้องปฏิเสธ (`ORDER_NOT_FOUND` / `ORDER_NOT_CANCELLED`) และหน้าเว็บต้องแสดงข้อความภาษาไทย (Task 1)
2. **ลบออร์เดอร์สุดท้ายในรายการ:** หน้าต้องเปลี่ยนเป็น "ยังไม่มีออร์เดอร์" ไม่ค้างหัวข้อว่าง (Task 2 ใช้ `refresh()` ให้หน้าโหลดข้อมูลใหม่จากเซิร์ฟเวอร์)
3. **กดลบซ้ำ หรือเปิดหลายแท็บ:** ลบออร์เดอร์ที่ซ่อนไปแล้วซ้ำต้องไม่ error (ทำให้ฟังก์ชัน idempotent) (Task 1)
4. **ใช้คีย์บอร์ดหรือโปรแกรมอ่านหน้าจอ:**
   - ปุ่มต้องมีชื่อที่บอกเลขออร์เดอร์
   - ลิงก์การ์ดยังกดเปิดรายละเอียดได้
   - ไม่มีปุ่มซ้อนอยู่ในลิงก์ (Task 2)
5. **ยังไม่ได้รัน 0006 บน Supabase:** หน้า `/orders` จะโหลดไม่ได้ (คอลัมน์ยังไม่มี) ข้อนี้บอกเจ้าของร้านใน README และในข้อความส่งงาน (Task 3)

---

### Task 1: ฐานข้อมูล ชนิดข้อมูล และข้อความ error

**Files:**
- Create: `supabase/migrations/0006_hide_cancelled_orders.sql`
- Modify: `lib/supabase/database.types.ts` (`OrderRow` + `Functions`), `lib/orders/form.ts` (`orderErrorMessage`)
- Test: `.superpowers/sdd/<workspace>/hide-order.test.mjs` (ชั่วคราว โปรเจกต์ไม่มีตัวรันเทสต์)

**Interfaces:**
- Produces:
  - คอลัมน์ `orders.hidden_by_customer boolean not null default false`
  - RPC `hide_my_order(p_order_id uuid) returns void`
  - `orderErrorMessage({ message: "ORDER_NOT_CANCELLED" })` → `"ลบได้เฉพาะออร์เดอร์ที่ยกเลิกแล้ว"`

- [ ] **Step 1: เทสต์ (RED)** ใช้ `node --test` import `lib/orders/form.ts` ตรง ๆ (Node ตัด `import type` ให้เอง)
  - `orderErrorMessage({ message: "ORDER_NOT_CANCELLED" })` ต้องเท่ากับ `"ลบได้เฉพาะออร์เดอร์ที่ยกเลิกแล้ว"`
  - ตรวจข้อความ migration:
    - มี `add column if not exists hidden_by_customer boolean not null default false`
    - มี `create or replace function public.hide_my_order(p_order_id uuid)`
    - มี `security definer`, `set search_path = ''`, `user_id = v_user`, `status <> 'cancelled'`, `raise exception 'ORDER_NOT_CANCELLED'`
    - มี `revoke execute on function public.hide_my_order(uuid) from public, anon` และ `grant execute … to authenticated`
- [ ] **Step 2: รันให้ล้ม** Run: `node --test <test>` · Expected: FAIL (ข้อความยังเป็นค่าตั้งต้น และยังไม่มีไฟล์ migration)
- [ ] **Step 3: เขียน**
  - **migration:**
    - หัวไฟล์รูปแบบเดียวกับ 0005 (`ต้องรัน 0001–0005 ก่อน`)
    - ฟังก์ชันตรวจ `auth.uid()` (`NOT_AUTHENTICATED`) แล้ว select ด้วย `id = p_order_id and user_id = v_user for update` (`ORDER_NOT_FOUND`)
    - สถานะต้องเป็น `cancelled` (`ORDER_NOT_CANCELLED`) แล้ว `update … set hidden_by_customer = true` ซึ่งทำซ้ำได้ไม่ error
  - **ชนิดข้อมูล:**
    - `OrderRow.hidden_by_customer: boolean` (คอมเมนต์ migrations/0006)
    - `Functions.hide_my_order: { Args: { p_order_id: string }; Returns: undefined }`
  - **`orderErrorMessage`:** เพิ่ม case `ORDER_NOT_CANCELLED`
- [ ] **Step 4: รันให้ผ่าน** Run: `node --test <test>; npm run lint` · Expected: PASS, lint ผ่าน

### Task 2: action กรองรายการ และปุ่มลบ

**Files:**
- Create: `components/orders/hide-order-dialog.tsx`
- Modify: `lib/orders/actions.ts`, `lib/orders/queries.ts` (`getMyOrders`), `components/orders/my-order-list.tsx`

**Interfaces:**
- Consumes: RPC `hide_my_order`, `orderErrorMessage` (Task 1)
- Produces:
  - `hideMyOrder(_prev: OrderActionState, formData: FormData): Promise<OrderActionState>` (ตรวจ UUID แบบ `cancelMyOrder`; สำเร็จแล้วเรียก `refresh()` จาก `next/cache`)
  - `HideOrderDialog({ orderId: string; orderNo: string })`

- [ ] **Step 1: `getMyOrders()`** เพิ่ม `.eq("hidden_by_customer", false)`
- [ ] **Step 2: `hideMyOrder`** แบบเดียวกับ `cancelMyOrder` (log `[order:hide]`)
- [ ] **Step 3: `HideOrderDialog`** โครงเดียวกับ `CancelOrderDialog`
  - **ปุ่มเปิด:** `variant="ghost"` `size-11` ไอคอน `Trash2` และ `aria-label="ลบออร์เดอร์ {orderNo} ออกจากรายการ"`
  - **หัวข้อ:** "ลบออร์เดอร์ {orderNo} ออกจากรายการไหม?"
  - **คำอธิบาย:** "ออร์เดอร์นี้ยกเลิกแล้ว ลบแล้วจะไม่แสดงในหน้านี้อีก (ร้านยังเก็บประวัติไว้)"
  - **ปุ่มในหน้าต่าง:** "ไม่ลบ" / ปุ่มส่ง `variant="destructive"` "ลบออกจากรายการ" ขณะส่งเป็น "กำลังลบ…"
  - สำเร็จแล้วปิดหน้าต่าง (`refresh()` ฝั่ง action ทำให้รายการอัปเดต)
- [ ] **Step 4: `MyOrderList`**
  - `<li>` เป็นกรอบการ์ด `flex items-center gap-1 rounded-2xl border bg-card pr-2`
  - `<Link>` เหลือ `flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-4 …` (hover/focus เดิม ไม่มีขอบของตัวเอง)
  - ถ้า `order.status === "cancelled"` ให้แสดง `<HideOrderDialog>` ต่อจากลิงก์
- [ ] **Step 5: ตรวจ** Run: `node scripts/check-theme.mjs; npm run lint; npm run build` · Expected: `theme ok` lint และ build ผ่าน

### Task 3: เอกสาร แล้วหยุดให้ตรวจ

**Files:** Modify `README.md` (ตาราง migrations), `supabase/SETUP.md` (ข้อ 3 และย่อหน้าข้อมูลตัวอย่าง), `supabase/seed.sql` (หัวไฟล์)

- [ ] **Step 1: README** ตาราง migrations เพิ่มแถว `0006_hide_cancelled_orders.sql` | ลูกค้าลบออร์เดอร์ที่ยกเลิกแล้วออกจากรายการของตัวเอง
- [ ] **Step 2: SETUP.md**
  - ลำดับไฟล์ "0001 → … → 0005" เป็น "0001 → … → 0006"
  - "ครบ 5 ไฟล์" → "ครบ 6 ไฟล์"
  - จำนวนตารางยังเป็น 10 เพราะไม่มีตารางใหม่
- [ ] **Step 3: seed.sql** "0001–0005" → "0001–0006"
- [ ] **Step 4: ตรวจ**
  - Run: `grep -rn "0005)\|ครบ 5 ไฟล์\|0001–0005" README.md supabase/SETUP.md supabase/seed.sql` · Expected: ไม่พบ
  - Run: `npm run lint` · Expected: ผ่าน
- [ ] **Step 5: STOP ให้เจ้าของร้านตรวจ (ห้าม commit เอง)**
  - รัน `0006_hide_cancelled_orders.sql` ใน SQL Editor
  - ลูกค้ายกเลิกออร์เดอร์ แล้วกด "ลบ" → ยืนยัน → ออร์เดอร์หายจากรายการ รีเฟรชแล้วก็ไม่กลับมา
  - แอดมินยังเห็นออร์เดอร์นั้นในหน้าสรุป (ตัวเลขยกเลิกไม่ลด)
  - ออร์เดอร์สถานะอื่นไม่มีปุ่มลบ
