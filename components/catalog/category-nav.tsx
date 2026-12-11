type CategoryNavProps = {
  categories: { id: string; label: string }[];
};

/**
 * แถบหมวดที่ติดอยู่ใต้แถบเมนูบน กดแล้วเลื่อนไปที่หมวดนั้น (ใช้ลิงก์ธรรมดา ไม่ต้องรอ JavaScript)
 * บนมือถือถ้าหมวดเยอะ เลื่อนแถบไปด้านข้างได้
 */
export function CategoryNav({ categories }: CategoryNavProps) {
  if (categories.length < 2) return null;
  return (
    <nav
      aria-label="หมวดเมนู"
      className="sticky top-(--header-height) z-30 border-b border-border/70 bg-background/95 backdrop-blur-md"
    >
      <ul className="page-shell flex gap-2 overflow-x-auto py-3">
        {categories.map((category) => (
          <li key={category.id}>
            <a
              href={`#${category.id}`}
              className="inline-flex h-11 items-center whitespace-nowrap rounded-[10px] border border-input bg-card px-4 text-sm font-medium outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {category.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
