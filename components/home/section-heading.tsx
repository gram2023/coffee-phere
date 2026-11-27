import { PhraseText } from "@/components/phrase-text";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  /** id ของ h2 ใช้คู่กับ aria-labelledby ของ section */
  id: string;
  eyebrow: string;
  /** ใส่เป็น array เพื่อกำหนดจุดที่ยอมให้ตัดบรรทัด (ดู PhraseText) */
  title: string | string[];
  description?: string;
  className?: string;
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="text-sm font-medium text-olive">{eyebrow}</p>
      <h2
        id={id}
        className="mt-2 font-heading text-3xl font-semibold leading-snug md:text-4xl"
      >
        <PhraseText text={title} />
      </h2>
      {description ? (
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
