import type { SceneName } from "@/lib/shop-data";
import { cn } from "@/lib/utils";

/*
 * ภาพวาดแกลเลอรีบรรยากาศร้าน ใช้แทนรูปถ่ายจริงจนถึง Phase 3
 * ทุกภาพใช้ขนาด 400x300 (4:3) และสีจากธีมเท่านั้น
 */

function WindowSeat() {
  return (
    <>
      <rect width="400" height="300" className="fill-secondary" />
      <rect y="250" width="400" height="50" className="fill-teak-gold/50" />
      <rect x="56" y="28" width="288" height="168" rx="4" className="fill-shutter/15" />
      <circle cx="120" cy="150" r="40" className="fill-shutter/60" />
      <circle cx="190" cy="132" r="50" className="fill-shutter/75" />
      <circle cx="290" cy="156" r="36" className="fill-shutter/50" />
      <rect x="56" y="170" width="288" height="26" className="fill-shutter/30" />
      <rect
        x="56"
        y="28"
        width="288"
        height="168"
        rx="4"
        className="fill-none stroke-card"
        strokeWidth="8"
      />
      <path d="M200 28v168" className="stroke-card" strokeWidth="6" />
      <path d="M90 200h80l40 50h-90zM230 200h80l30 50h-80z" className="fill-card/40" />
      <rect x="44" y="194" width="312" height="10" rx="3" className="fill-card" />
      <rect x="96" y="232" width="208" height="10" rx="5" className="fill-teak-gold" />
      <rect x="120" y="242" width="8" height="52" className="fill-teak-gold" />
      <rect x="272" y="242" width="8" height="52" className="fill-teak-gold" />
      <rect x="140" y="220" width="52" height="12" rx="2" className="fill-shutter" />
      <rect x="146" y="212" width="44" height="8" rx="2" className="fill-teak-gold" />
      <path d="M228 204h28l-3 26h-22z" className="fill-card" />
      <path d="M256 210a7 7 0 0 1 0 12" className="fill-none stroke-card" strokeWidth="3" />
      <ellipse cx="242" cy="231" rx="22" ry="3.5" className="fill-card" />
    </>
  );
}

function CoffeeBar() {
  return (
    <>
      <rect width="400" height="300" className="fill-teak" />
      {[110, 290].map((x) => (
        <g key={x}>
          <circle cx={x} cy="74" r="44" className="fill-teak-gold/20" />
          <path d={`M${x} 0v52`} className="stroke-teak-gold/60" strokeWidth="2" />
          <path d={`M${x - 24} 74a24 24 0 0 1 48 0z`} className="fill-teak-gold" />
        </g>
      ))}
      <rect x="40" y="128" width="320" height="5" rx="2" className="fill-teak-gold" />
      {[60, 92, 124, 250, 282, 314].map((x) => (
        <path key={x} d={`M${x} 108h22l-3 20h-16z`} className="fill-card/90" />
      ))}
      <rect y="206" width="400" height="94" className="fill-teak-gold" />
      <rect y="198" width="400" height="12" className="fill-teak-gold/80" />
      <rect x="140" y="140" width="120" height="58" rx="8" className="fill-card" />
      <rect x="140" y="140" width="120" height="14" rx="7" className="fill-muted-foreground/50" />
      <circle cx="200" cy="170" r="9" className="fill-teak" />
      <circle cx="200" cy="170" r="4" className="fill-teak-gold" />
      <rect x="156" y="164" width="18" height="12" rx="2" className="fill-teak" />
      <rect x="226" y="164" width="18" height="12" rx="2" className="fill-teak" />
      <path d="M160 184h14l-2 12h-10zM228 184h14l-2 12h-10z" className="fill-teak-gold" />
    </>
  );
}

function Garden() {
  return (
    <>
      <rect width="400" height="300" className="fill-shutter/15" />
      <circle cx="322" cy="64" r="30" className="fill-teak-gold/70" />
      <rect y="222" width="400" height="78" className="fill-shutter/40" />
      <rect x="66" y="150" width="12" height="80" className="fill-teak-gold" />
      <circle cx="72" cy="132" r="46" className="fill-shutter" />
      <rect x="330" y="160" width="10" height="66" className="fill-teak-gold" />
      <circle cx="335" cy="146" r="36" className="fill-shutter/80" />
      <path d="M140 130l70-36 70 36z" className="fill-teak-gold" />
      <path d="M210 94v130" className="stroke-teak" strokeWidth="4" />
      <rect x="170" y="196" width="80" height="8" rx="4" className="fill-teak" />
      <path d="M178 204v26M242 204v26" className="stroke-teak" strokeWidth="5" />
      <path d="M222 182h16l-2 14h-12z" className="fill-card" />
      <rect x="96" y="208" width="54" height="7" rx="3" className="fill-teak-gold" />
      <path d="M102 215v18M144 215v18" className="stroke-teak-gold" strokeWidth="5" />
      <rect x="270" y="208" width="54" height="7" rx="3" className="fill-teak-gold" />
      <path d="M276 215v18M318 215v18" className="stroke-teak-gold" strokeWidth="5" />
    </>
  );
}

function LatteArt() {
  return (
    <>
      <rect width="400" height="300" className="fill-teak-gold" />
      <path d="M0 60h400M0 140h400M0 220h400" className="stroke-teak/25" strokeWidth="3" />
      <circle cx="200" cy="150" r="108" className="fill-card" />
      <rect x="264" y="138" width="60" height="24" rx="12" className="fill-background" />
      <circle cx="200" cy="150" r="76" className="fill-background" />
      <circle cx="200" cy="150" r="64" className="fill-teak-gold" />
      <path
        d="M200 192C160 166 150 140 166 124c14-14 30-8 34 6 4-14 20-20 34-6 16 16 6 42-34 68z"
        className="fill-card"
      />
      <rect
        x="104"
        y="236"
        width="70"
        height="8"
        rx="4"
        transform="rotate(-35 139 240)"
        className="fill-muted-foreground/40"
      />
      {[
        [56, 64, 30],
        [348, 52, -20],
        [356, 252, 50],
      ].map(([cx, cy, angle]) => (
        <g key={`${cx}-${cy}`} transform={`rotate(${angle} ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy} rx="13" ry="9" className="fill-teak" />
          <path d={`M${cx - 9} ${cy}h18`} className="stroke-teak-gold" strokeWidth="2" />
        </g>
      ))}
    </>
  );
}

function Roaster() {
  return (
    <>
      <rect width="400" height="300" className="fill-secondary" />
      <rect y="252" width="400" height="48" className="fill-teak-gold/50" />
      <rect x="236" y="0" width="16" height="96" className="fill-teak/80" />
      <path d="M160 92l-14-38h78l-14 38z" className="fill-teak-gold" />
      <rect x="100" y="88" width="170" height="140" rx="18" className="fill-teak" />
      <circle cx="185" cy="158" r="46" className="fill-teak-gold" />
      <circle cx="185" cy="158" r="22" className="fill-teak-gold/70" />
      <rect x="112" y="226" width="12" height="30" className="fill-teak" />
      <rect x="246" y="226" width="12" height="30" className="fill-teak" />
      <rect x="326" y="230" width="8" height="26" className="fill-teak" />
      <ellipse cx="330" cy="222" rx="54" ry="14" className="fill-teak" />
      <ellipse cx="330" cy="220" rx="44" ry="8" className="fill-teak-gold" />
      {[300, 314, 328, 342, 356, 320, 336].map((x, i) => (
        <ellipse
          key={`${x}-${i}`}
          cx={x}
          cy={i < 5 ? 219 : 215}
          rx="4"
          ry="2.6"
          className="fill-teak"
        />
      ))}
      <path d="M26 256c-4-34 4-56 18-62h38c14 6 22 28 18 62z" className="fill-teak-gold" />
      <path d="M42 196l8-10h26l8 10" className="fill-none stroke-teak-gold" strokeWidth="3" />
    </>
  );
}

const SCENES: Record<SceneName, () => React.JSX.Element> = {
  "window-seat": WindowSeat,
  "coffee-bar": CoffeeBar,
  garden: Garden,
  "latte-art": LatteArt,
  roaster: Roaster,
};

export function GalleryScene({
  scene,
  className,
}: {
  scene: SceneName;
  className?: string;
}) {
  const Scene = SCENES[scene];
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={cn("block", className)}
    >
      <Scene />
    </svg>
  );
}
