import { cn } from "@/lib/utils";

const LAMP_X = [270, 350, 430];
const JAR_X = [262, 298, 334];

/**
 * ภาพวาดบรรยากาศในร้าน (หน้าต่าง โคมไฟ เคาน์เตอร์บาร์)
 * ใช้แทนรูปถ่ายจริงจนกว่าแอดมินจะอัปโหลดรูปใน Phase 3
 */
export function HeroScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 360"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={cn("block", className)}
    >
      {/* ผนังและพื้น */}
      <rect width="480" height="360" className="fill-secondary" />
      <rect y="300" width="480" height="60" className="fill-teak-gold/50" />

      {/* หน้าต่างโค้ง มองเห็นต้นไม้ด้านนอก */}
      <path d="M40 262V130a75 75 0 0 1 150 0v132z" className="fill-shutter/15" />
      <circle cx="148" cy="196" r="34" className="fill-shutter/70" />
      <circle cx="88" cy="214" r="26" className="fill-shutter/50" />
      <rect x="40" y="236" width="150" height="26" className="fill-shutter/30" />
      <path
        d="M40 262V130a75 75 0 0 1 150 0v132z"
        className="fill-none stroke-card"
        strokeWidth="8"
      />
      <path d="M115 55v207M40 180h150" className="stroke-card" strokeWidth="6" />
      <rect x="30" y="258" width="170" height="10" rx="3" className="fill-card" />

      {/* ต้นไม้ในกระถางบนขอบหน้าต่าง */}
      <path d="M54 236h24l-3 22H57z" className="fill-teak-gold" />
      <ellipse cx="58" cy="224" rx="7" ry="14" transform="rotate(-25 58 224)" className="fill-shutter" />
      <ellipse cx="74" cy="222" rx="7" ry="15" transform="rotate(25 74 222)" className="fill-shutter" />
      <ellipse cx="66" cy="216" rx="6" ry="16" className="fill-shutter/80" />

      {/* โคมไฟห้อยเพดาน */}
      {LAMP_X.map((x) => (
        <g key={x}>
          <circle cx={x} cy="98" r="34" className="fill-teak-gold/35" />
          <path d={`M${x} 0v74`} className="stroke-teak" strokeWidth="2" />
          <path d={`M${x - 22} 96a22 22 0 0 1 44 0z`} className="fill-teak" />
          <circle cx={x} cy="98" r="6" className="fill-teak-gold" />
        </g>
      ))}

      {/* ชั้นวางโหลเมล็ดกาแฟและแก้ว */}
      <rect x="246" y="176" width="210" height="6" rx="2" className="fill-teak-gold" />
      {JAR_X.map((x, i) => (
        <g key={x}>
          <rect x={x} y="146" width="26" height="30" rx="4" className="fill-card" />
          <rect
            x={x + 3}
            y="158"
            width="20"
            height="16"
            rx="2"
            className={i === 1 ? "fill-teak" : "fill-teak-gold"}
          />
          <rect x={x - 1} y="142" width="28" height="6" rx="2" className="fill-teak" />
        </g>
      ))}
      <path d="M390 160h24l-3 16h-18z" className="fill-card" />
      <path d="M420 160h24l-3 16h-18z" className="fill-shutter/70" />

      {/* เคาน์เตอร์บาร์ */}
      <rect x="232" y="250" width="248" height="110" className="fill-teak-gold" />
      <rect x="222" y="240" width="258" height="14" rx="3" className="fill-teak" />
      <path
        d="M262 270v74M322 270v74M382 270v74M442 270v74"
        className="stroke-teak/30"
        strokeWidth="2"
      />

      {/* เครื่องชงเอสเปรสโซ */}
      <rect x="372" y="186" width="92" height="54" rx="6" className="fill-card" />
      <rect x="372" y="186" width="92" height="12" rx="6" className="fill-muted-foreground/40" />
      <rect x="392" y="208" width="14" height="10" rx="2" className="fill-teak" />
      <rect x="430" y="208" width="14" height="10" rx="2" className="fill-teak" />
      <circle cx="418" cy="214" r="5" className="fill-teak-gold" />

      {/* แก้วกาแฟร้อนและแก้วเย็นบนเคาน์เตอร์ */}
      <ellipse cx="282" cy="238" rx="22" ry="4" className="fill-card" />
      <path d="M268 214h28l-3 22h-22z" className="fill-card" />
      <path d="M296 218a7 7 0 0 1 0 12" className="fill-none stroke-card" strokeWidth="3" />
      <path
        d="M276 206c-4-6 4-8 0-14M288 206c-4-6 4-8 0-14"
        className="fill-none stroke-teak-gold/40"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M326 206h22l-3 32h-16z" className="fill-teak-gold" />
      <rect x="324" y="200" width="26" height="7" rx="2" className="fill-teak" />

      {/* โต๊ะกลมและเก้าอี้ */}
      <path d="M100 276h20l-2 18h-16z" className="fill-card" />
      <rect x="62" y="294" width="104" height="8" rx="4" className="fill-teak" />
      <rect x="110" y="302" width="8" height="46" className="fill-teak" />
      <rect x="92" y="346" width="44" height="6" rx="3" className="fill-teak" />
      <path
        d="M214 262v86M214 304h-34v44"
        className="fill-none stroke-teak"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}
