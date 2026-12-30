import Link from "next/link";
import { Hammer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { CurrentUser } from "@/lib/auth/user";

type ComingSoonProps = {
  title: string;
  phase: string;
  description: string;
  /** ใครเข้าหน้านี้ได้ (แสดงไว้ช่วยทดสอบระบบสิทธิ์) */
  audience: string;
  user: CurrentUser;
};

/** หน้าชั่วคราว: ใช้ทดสอบระบบกันสิทธิ์ใน Phase 2 และจะถูกแทนด้วยหน้าจริงในเฟสถัดไป */
export function ComingSoon({ title, phase, description, audience, user }: ComingSoonProps) {
  return (
    <section className="page-shell py-16 md:py-24">
      <div className="mx-auto max-w-xl rounded-2xl border border-dashed bg-card p-8 text-center">
        <span
          aria-hidden="true"
          className="mx-auto grid size-12 place-items-center rounded-full bg-secondary text-shutter"
        >
          <Hammer className="size-6" />
        </span>
        <p className="mt-4 text-sm font-medium text-shutter">กำลังสร้างใน {phase}</p>
        <h1 className="mt-1 font-heading text-3xl font-extrabold leading-snug">{title}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{description}</p>

        <dl className="mt-6 grid gap-2 rounded-lg bg-secondary/60 p-4 text-left text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4">
          <dt className="text-muted-foreground">ใครเข้าได้</dt>
          <dd className="font-medium">{audience}</dd>
          <dt className="text-muted-foreground">คุณคือ</dt>
          <dd className="font-medium">
            {user.name} ({ROLE_LABELS[user.role]})
          </dd>
        </dl>

        <Button asChild variant="outline" className="mt-6 h-11 px-6 text-base">
          <Link href="/">กลับหน้าแรก</Link>
        </Button>
      </div>
    </section>
  );
}
