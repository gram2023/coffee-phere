import { Coffee, Droplets, Flame, Hourglass, Sprout, type LucideIcon } from "lucide-react";

import { SectionHeading } from "@/components/home/section-heading";

const STEPS: { title: string; text: string; icon: LucideIcon }[] = [
  { title: "เลือกเมล็ด", text: "คัดเมล็ดก่อนเข้าเครื่องคั่ว", icon: Sprout },
  { title: "คั่ว", text: "คั่วเองในร้าน", icon: Flame },
  { title: "พักเมล็ด", text: "รอให้กลิ่นและรสเข้าที่", icon: Hourglass },
  { title: "ชง", text: "ชงสดทุกแก้ว", icon: Droplets },
  { title: "เสิร์ฟ", text: "พร้อมดื่มถึงมือคุณ", icon: Coffee },
];

/** จากเมล็ดสู่แก้ว: 5 ขั้นตอน มือถือเรียงลง จอใหญ่เรียงแถวเดียว */
export function ProcessSection() {
  return (
    <section aria-labelledby="process-title" className="py-12 md:py-16">
      <div className="page-shell">
        <SectionHeading id="process-title" title="จากเมล็ด สู่แก้ว" className="mx-auto text-center" />
        <ol className="mx-auto mt-10 grid max-w-sm gap-6 md:max-w-none md:grid-cols-5 md:gap-4">
          {STEPS.map(({ title, text, icon: Icon }, index) => (
            <li key={title} className="flex items-center gap-6 md:flex-col md:gap-4 md:text-center">
              <span
                aria-hidden="true"
                className="grid size-24 shrink-0 place-items-center rounded-full bg-rose lg:size-32"
              >
                <Icon className="size-12 lg:size-16" strokeWidth={1.25} />
              </span>
              <div>
                <h3 className="font-heading text-2xl font-extrabold leading-snug lg:text-3xl">
                  <span aria-hidden="true">{index + 1}. </span>
                  {title}
                </h3>
                <p className="mt-1 text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
