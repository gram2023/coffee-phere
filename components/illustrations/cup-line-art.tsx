/** ภาพลายเส้นแก้วกาแฟเย็น ใช้ในส่วนบนของหน้าแรกเมื่อยังไม่มีรูปร้าน */
export function CupLineArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 400"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* กาแฟในแก้ว */}
      <path d="M80 190c26-14 54 14 80 0s54 14 80 0l-17 182a12 12 0 0 1-12 11H109a12 12 0 0 1-12-11z" className="fill-rose" />
      {/* แก้ว ฝา หลอด */}
      <path d="M68 116l29 256a12 12 0 0 0 12 11h102a12 12 0 0 0 12-11l29-256" />
      <rect x="54" y="88" width="212" height="28" rx="10" className="fill-background" />
      <path d="M172 88l18-70 34-8" />
      {/* น้ำแข็ง */}
      <rect x="104" y="150" width="44" height="44" rx="8" transform="rotate(-12 126 172)" className="fill-background" />
      <rect x="166" y="142" width="44" height="44" rx="8" transform="rotate(14 188 164)" className="fill-background" />
      {/* เมล็ดกาแฟบนแก้ว */}
      <ellipse cx="160" cy="288" rx="26" ry="36" transform="rotate(24 160 288)" className="fill-background" />
      <path d="M174 256c-22 20-4 40-28 64" />
    </svg>
  );
}
