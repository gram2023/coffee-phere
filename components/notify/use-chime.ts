"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type WindowWithWebkitAudio = Window & { webkitAudioContext?: typeof AudioContext };

/** เสียงโน้ตเดียวที่ดังแล้วค่อย ๆ จางหาย */
function tone(ctx: AudioContext, frequency: number, at: number, duration: number) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.4, at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(at);
  oscillator.stop(at + duration + 0.05);
}

/**
 * เสียงเตือน "ติ๊ง-ต่อง" สร้างด้วย Web Audio (ไม่ต้องมีไฟล์เสียง ไม่ต้องติดตั้งอะไรเพิ่ม)
 * เบราว์เซอร์ไม่ยอมให้เว็บส่งเสียงเองจนกว่าผู้ใช้จะแตะหน้าเว็บ
 * จึงต้องเรียก enable() จากปุ่มที่ผู้ใช้กดก่อน (ต้องกดใหม่ทุกครั้งที่เปิดหน้า)
 */
export function useChime() {
  const ctxRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(false);
  const [enabled, setEnabled] = useState(false);

  const ring = useCallback((times: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    // มือถือบางรุ่นพักเสียงเมื่อสลับแอป ลองปลุกก่อน (ถ้าไม่ได้ก็เงียบ ไม่ทำให้หน้าเว็บพัง)
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    const start = ctx.currentTime + 0.05;
    for (let i = 0; i < times; i++) {
      const offset = start + i * 1.1;
      tone(ctx, 1318.5, offset, 0.55); // E6
      tone(ctx, 1046.5, offset + 0.32, 0.75); // C6
    }
  }, []);

  /** เปิดเสียง (เรียกจาก onClick เท่านั้น) จะดังให้ฟัง 1 ครั้ง คืน false ถ้าเครื่องนี้เล่นเสียงไม่ได้ */
  const enable = useCallback(async (): Promise<boolean> => {
    const AudioCtor = window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtor) return false;
    ctxRef.current ??= new AudioCtor();
    try {
      await ctxRef.current.resume();
    } catch {
      return false;
    }
    const ok = ctxRef.current.state === "running";
    enabledRef.current = ok;
    setEnabled(ok);
    if (ok) ring(1);
    return ok;
  }, [ring]);

  const disable = useCallback(() => {
    enabledRef.current = false;
    setEnabled(false);
  }, []);

  /** เล่นเสียงเตือน (ไม่ดังถ้ายังไม่ได้เปิดเสียง) */
  const play = useCallback(
    (times = 1) => {
      if (enabledRef.current) ring(times);
    },
    [ring],
  );

  useEffect(() => {
    return () => {
      void ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
    };
  }, []);

  return { enabled, enable, disable, play };
}
