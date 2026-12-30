import { PhraseText } from "@/components/phrase-text";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  /** id ของ h2 ใช้คู่กับ aria-labelledby ของ section */
  id: string;
  /** ใส่เป็น array เพื่อกำหนดจุดที่ยอมให้ตัดบรรทัด (ดู PhraseText) */
  title: string | string[];
  description?: string;
  className?: string;
};

export function SectionHeading({ id, title, description, className }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-4xl", className)}>
      <h2 id={id} className="font-heading text-[clamp(2.5rem,10vw,4.5rem)] font-extrabold leading-[1.2]">
        <PhraseText text={title} />
      </h2>
      {description ? (
        <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
