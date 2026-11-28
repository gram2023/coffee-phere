/** ชื่อสินค้า ……… ราคา แบบป้ายเมนูร้านกาแฟ (เส้นจุดโยงชื่อไปที่ราคา) */
export function PriceLine({ name, price }: { name: string; price: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <h3 className="min-w-0 font-heading text-lg font-semibold leading-snug">{name}</h3>
      <span
        aria-hidden="true"
        className="min-w-4 flex-1 -translate-y-1 border-b-2 border-dotted border-teak-gold/50"
      />
      <p className="shrink-0 font-semibold tabular-nums text-shutter">{price}</p>
    </div>
  );
}
