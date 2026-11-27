import { cn } from "@/lib/utils";

// [x, y, กว้าง, สูง] ของอาคารในแผนที่ จัดไม่ให้ทับถนน
const BUILDINGS = [
  [150, 24, 70, 48],
  [150, 104, 80, 48],
  [276, 24, 100, 48],
  [276, 104, 100, 48],
  [20, 190, 80, 40],
  [150, 192, 76, 44],
  [276, 192, 44, 40],
  [346, 192, 40, 40],
];

/** แผนที่ภาพวาด (ตกแต่งเท่านั้น) ปุ่ม "เปิดใน Google Maps" คือทางนำทางจริง */
export function MapSketch({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={cn("block", className)}
    >
      <rect width="400" height="300" className="fill-muted" />
      {/* สวนสาธารณะและลำน้ำ */}
      <path
        d="M24 40c40-20 100-12 118 18s-6 64-48 70-82-6-88-40 0-38 18-48z"
        className="fill-olive/30"
      />
      <path
        d="M-10 262c80-30 140 10 210-14s120-60 210-44"
        className="fill-none stroke-olive/20"
        strokeWidth="22"
      />
      {/* ถนน */}
      <path d="M0 170h400M250 0v300" className="stroke-card" strokeWidth="16" />
      <path d="M0 90h400M120 0v300M330 170v130" className="stroke-card" strokeWidth="8" />
      {BUILDINGS.map(([x, y, w, h]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={w}
          height={h}
          rx="4"
          className="fill-secondary"
        />
      ))}
      {/* หมุดตำแหน่งร้าน */}
      <ellipse cx="250" cy="176" rx="16" ry="5" className="fill-espresso/25" />
      <path
        d="M250 174c-18-22-28-36-28-50a28 28 0 0 1 56 0c0 14-10 28-28 50z"
        className="fill-primary"
      />
      <circle cx="250" cy="124" r="10" className="fill-crema" />
    </svg>
  );
}
