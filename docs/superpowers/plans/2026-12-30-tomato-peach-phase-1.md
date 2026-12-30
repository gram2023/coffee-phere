# ส้มมะเขือเทศ + พีช เฟส 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** สี ฟอนต์ สคริปต์ตรวจ แถบเมนู ท้ายเว็บ และส่วนบนของหน้าแรกเป็นธีมใหม่
**Architecture:** เปลี่ยนค่าตัวแปรใน `:root` และเพิ่ม `@utility tomato-surface` ชิ้นส่วนเดิมจึงใช้คลาสเดิมได้
**Tech Stack:** Tailwind v4, `next/font/google` (ไม่มี package ใหม่)
**Spec:** `docs/superpowers/specs/2026-12-30-tomato-peach-redesign-design.md`

## Global Constraints

- ค่าสีตามสเปกข้อ 4 · ตัวหนังสือ ≥ 4.5:1 · ห้ามตัวหนังสือขาวหรือครีมบนส้ม
- ไม่ commit เอง และหยุดให้เจ้าของร้านตรวจเมื่อจบเฟส
- `fretwork` คงไว้ที่หลังร้านและตั๋วจนถึงเฟส 3 · `coffee-bean` คงไว้จนถึงเฟส 2

## Review Focus

1. ไม่มีรูปส่วนบน: แสดงภาพลายเส้น ไม่มีช่องว่าง
2. ชื่อร้านยาว 80 ตัวอักษร: ชื่อยักษ์ท้ายเว็บไม่ทำให้หน้าเลื่อนแนวนอน
3. จอ 360px: สโลแกนไม่ล้น แถบเมนูไม่ดันปุ่มหลุดจอ
4. ลิงก์ `text-primary` กลายเป็นสีเดียวกับตัวหนังสือ: ต้องขีดเส้นใต้ตลอด
5. วงโฟกัสบนส้ม: ต้องทึบ

### Task 1: สีและฟอนต์

**Files:** `scripts/check-theme.mjs`, `app/globals.css`, `app/layout.tsx`, ไฟล์ที่มีลิงก์ `text-primary`
**Produces:** `bg-tomato`, `bg-stamp`, `tomato-surface`, ฟอนต์ `--font-noto-thai` ผ่าน `font-heading`

- [ ] แก้ค่าที่คาดในสคริปต์ เพิ่มข้อตรวจ `tomato-surface` และลิงก์ต้องขีดเส้นใต้ แล้วรันให้ล้ม
- [ ] แก้ CSS ฟอนต์ `themeColor` `#f05a2a` และลิงก์
- [ ] `node scripts/check-theme.mjs` เหลือเฉพาะข้อของ Task 2

### Task 2: แถบเมนู ส่วนบน ท้ายเว็บ

**Files:** `components/site-header.tsx`, `components/site-nav.tsx`, `components/home/hero-section.tsx`, `components/illustrations/cup-line-art.tsx` (ใหม่), `components/site-footer.tsx`, `components/admin/shop-info-form.tsx` (คำอธิบายช่องรูป)

- [ ] แก้ตามสเปกข้อ 5 ลำดับ 1, 2, 11
- [ ] สคริปต์ตรวจพิมพ์ `theme ok`, `npm run lint` และ `npm run build` ผ่าน
- [ ] เปิดดูที่ 360, 768, 1440px และตรวจว่าไม่มีการเลื่อนแนวนอน
- [ ] STOP ให้เจ้าของร้านตรวจ
