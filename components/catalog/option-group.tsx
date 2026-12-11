import { cn } from "@/lib/utils";

export type ChoiceOption<T extends string | number> = {
  value: T;
  label: string;
  /** บรรทัดเล็กใต้ตัวเลือก เช่น ราคา */
  hint?: string;
};

type OptionGroupProps<T extends string | number> = {
  legend: string;
  name: string;
  options: ChoiceOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/**
 * ตัวเลือกแบบเลือกได้ข้อเดียว (radio) หน้าตาเป็นปุ่ม กดง่ายบนมือถือ
 * ตัวที่เลือกอยู่มีกรอบหนาขึ้นและพื้นเปลี่ยนสี (ไม่สื่อด้วยสีอย่างเดียว)
 */
export function OptionGroup<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
  className,
}: OptionGroupProps<T>) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className={cn("mt-2 grid grid-cols-3 gap-2", className)}>
        {options.map((option) => (
          <label
            key={String(option.value)}
            className="flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-lg border border-input bg-background px-2 py-2 text-center transition-colors has-checked:border-primary has-checked:bg-secondary has-checked:ring-2 has-checked:ring-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name={name}
              value={String(option.value)}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span className="text-sm font-medium">{option.label}</span>
            {option.hint ? (
              <span className="text-xs text-muted-foreground tabular-nums">{option.hint}</span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
