import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "ไม่มีสิทธิ์เข้าถึง" };

export default function NoAccessPage() {
  return (
    <section className="page-shell py-16 md:py-24">
      <div className="mx-auto max-w-md rounded-2xl border bg-card p-8 text-center">
        <span
          aria-hidden="true"
          className="mx-auto grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground"
        >
          <ShieldAlert className="size-6" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-extrabold leading-snug">
          ไม่มีสิทธิ์เข้าหน้านี้
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          หน้านี้สำหรับพนักงานหรือแอดมินของร้านเท่านั้น
          ถ้าคิดว่าควรเข้าได้ กรุณาติดต่อแอดมินให้เปลี่ยนสิทธิ์บัญชีของคุณ
        </p>
        <Button asChild className="mt-6 h-11 px-6 text-base">
          <Link href="/">กลับหน้าแรก</Link>
        </Button>
      </div>
    </section>
  );
}
