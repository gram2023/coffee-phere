"use client";

import { useSyncExternalStore } from "react";

import {
  addCartLine,
  CART_STORAGE_KEY,
  cartCount,
  cartSubtotal,
  sanitizeCart,
  type CartLine,
  type NewCartLine,
} from "@/lib/cart";
import { MAX_QUANTITY } from "@/lib/catalog";

/*
 * ตะกร้าเก็บใน localStorage ของเบราว์เซอร์ลูกค้า
 * - อ่าน/เขียนครอบ try/catch (โหมดไม่ระบุตัวตนหรือบล็อกข้อมูลเว็บ จะใช้ได้แค่ในหน้านั้น)
 * - เปิดหลายแท็บ: แท็บอื่นอัปเดตตามผ่าน event "storage"
 */

const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedLines: CartLine[] = EMPTY;
let memoryFallback: CartLine[] | null = null;
/** เพิ่มทุกครั้งที่ลูกค้าใส่ของแล้วจำนวนเพิ่ม (โหลดหน้าใหม่เริ่มที่ 0 ตัวเลขตะกร้าจึงไม่เด้งเอง) */
let addedTick = 0;
const getAddedTick = () => addedTick;

function readCart(): CartLine[] {
  if (memoryFallback) return memoryFallback;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(CART_STORAGE_KEY);
  } catch {
    return cachedLines;
  }
  if (raw === cachedRaw) return cachedLines;
  cachedRaw = raw;
  try {
    cachedLines = raw ? sanitizeCart(JSON.parse(raw)) : EMPTY;
  } catch {
    cachedLines = EMPTY;
  }
  return cachedLines;
}

function writeCart(lines: CartLine[]) {
  const raw = JSON.stringify(lines);
  cachedLines = lines;
  cachedRaw = raw;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
    memoryFallback = null;
  } catch {
    // เก็บลงเครื่องไม่ได้ ใช้ในหน้านี้ไปก่อน
    memoryFallback = lines;
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  // ฝั่งเซิร์ฟเวอร์ไม่มีตะกร้า (ตะกร้าอยู่ในเบราว์เซอร์) จึงเริ่มจากว่าง แล้วค่อยแสดงหลังโหลดหน้าเสร็จ
  const lines = useSyncExternalStore(subscribe, readCart, () => EMPTY);
  const tick = useSyncExternalStore(subscribe, getAddedTick, () => 0);

  return {
    lines,
    /** ใช้เป็น key ให้ตัวเลขบนไอคอนตะกร้าเด้งใหม่ทุกครั้งที่ใส่ของ */
    addedTick: tick,
    count: cartCount(lines),
    subtotal: cartSubtotal(lines),
    /** คืน true ถ้าจำนวนถูกจำกัด (เกินจำนวนสูงสุดหรือสต็อก) */
    add(line: NewCartLine): boolean {
      const before = readCart();
      const result = addCartLine(before, line);
      // เพิ่มก่อน writeCart เพื่อให้ผู้ฟังเห็นค่าใหม่พร้อมกับตะกร้า
      if (cartCount(result.lines) > cartCount(before)) addedTick += 1;
      writeCart(result.lines);
      return result.capped;
    },
    setQuantity(key: string, quantity: number) {
      writeCart(
        readCart().map((line) =>
          line.key === key
            ? { ...line, quantity: Math.max(1, Math.min(quantity, line.maxQuantity, MAX_QUANTITY)) }
            : line,
        ),
      );
    },
    remove(key: string) {
      writeCart(readCart().filter((line) => line.key !== key));
    },
    clear() {
      writeCart(EMPTY);
    },
  };
}
