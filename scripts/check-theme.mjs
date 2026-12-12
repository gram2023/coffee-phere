// ตรวจธีม "สักทองยามค่ำ" (docs/superpowers/specs/2026-12-01-dark-teak-redesign-design.md)
// รัน: node scripts/check-theme.mjs   ผ่าน = พิมพ์ "theme ok" / ไม่ผ่าน = พิมพ์ทุกข้อแล้วจบด้วย exit 1
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.cwd();
const failures = [];
const fail = (message) => failures.push(message);

// 1) ค่าตัวแปรใน :root ต้องตรงกับเอกสารออกแบบ
const EXPECTED_TOKENS = {
  background: "#1a120d",
  foreground: "#f4ebe1",
  card: "#241911",
  "card-foreground": "#f4ebe1",
  popover: "#2e2017",
  "popover-foreground": "#f4ebe1",
  primary: "#c99a62",
  "primary-foreground": "#1a120d",
  secondary: "#2e2017",
  "secondary-foreground": "#f4ebe1",
  muted: "#2e2017",
  "muted-foreground": "#b9a593",
  accent: "#2e2017",
  "accent-foreground": "#f4ebe1",
  destructive: "#f08470",
  border: "#3d2c20",
  input: "#8a7260",
  // ทองอ่อน ไม่ใช่ทองคาราเมล: ดูข้อ 2b (วงโฟกัสโปร่ง 50% ต้องได้ 3:1)
  ring: "#e2bd8a",
  teak: "#241911",
  "teak-foreground": "#f4ebe1",
  "teak-gold": "#c99a62",
  rose: "#e9c4bc",
  "rose-foreground": "#3b2418",
  shutter: "#5fae86",
  "shutter-foreground": "#1a120d",
  star: "#e2bd8a",
  "gold-light": "#e2bd8a",
  indigo: "#34487f",
  "indigo-foreground": "#e3e8f7",
  placeholder: "#9c8673",
};

const css = readFileSync(join(ROOT, "app/globals.css"), "utf8");
const rootBlock = css.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const tokens = Object.fromEntries(
  [...rootBlock.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim().toLowerCase()]),
);

for (const [name, expected] of Object.entries(EXPECTED_TOKENS)) {
  if (tokens[name] !== expected) fail(`สี --${name} ควรเป็น ${expected} แต่เป็น ${tokens[name] ?? "(ไม่มี)"}`);
}

// 2) contrast ตามสูตร WCAG (คำนวณได้เฉพาะค่าที่เป็น hex)
function luminance(hex) {
  const channels = hex.slice(1).match(/\w\w/g).map((part) => parseInt(part, 16) / 255);
  const [r, g, b] = channels.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const CONTRAST_RULES = [
  ...["background", "card", "popover"].flatMap((bg) => [
    ["foreground", bg, 4.5],
    ["muted-foreground", bg, 4.5],
  ]),
  ["primary-foreground", "primary", 4.5],
  ["destructive", "background", 4.5],
  ["destructive", "card", 4.5],
  ["shutter", "background", 4.5],
  ["shutter", "card", 4.5],
  ["shutter-foreground", "shutter", 4.5],
  ["rose-foreground", "rose", 4.5],
  ["teak-foreground", "teak", 4.5],
  ["input", "background", 3],
  ["input", "card", 3],
  ["star", "card", 3],
  ["gold-light", "background", 4.5],
  ["indigo-foreground", "indigo", 4.5],
  ["placeholder", "background", 4.5],
  ["placeholder", "card", 4.5],
];

const isHex = (value) => /^#[0-9a-f]{6}$/.test(value ?? "");
for (const [fg, bg, minimum] of CONTRAST_RULES) {
  if (!isHex(tokens[fg]) || !isHex(tokens[bg])) {
    fail(`contrast --${fg} บน --${bg}: ต้องเป็นค่า hex 6 หลักจึงตรวจได้`);
    continue;
  }
  const ratio = contrast(tokens[fg], tokens[bg]);
  if (ratio < minimum) fail(`contrast --${fg} บน --${bg} = ${ratio.toFixed(2)}:1 ต่ำกว่า ${minimum}:1`);
}

// 2b) วงโฟกัสของ shadcn ใช้ ring-ring/50 (โปร่ง 50%) ทั้งเว็บ: สีที่ผสมกับพื้นแล้วต้องเห็นชัด ≥ 3:1
function mix(fg, bg, alpha) {
  const [f, b] = [fg, bg].map((hex) => hex.slice(1).match(/\w\w/g).map((part) => parseInt(part, 16)));
  return `#${f.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, "0")).join("")}`;
}

for (const bg of ["background", "card", "popover"]) {
  if (!isHex(tokens.ring) || !isHex(tokens[bg])) continue;
  const ratio = contrast(mix(tokens.ring, tokens[bg], 0.5), tokens[bg]);
  if (ratio < 3) fail(`วงโฟกัส (--ring 50%) บน --${bg} = ${ratio.toFixed(2)}:1 ต่ำกว่า 3:1`);
}

// 3) สีแถบเบราว์เซอร์บนมือถือ
const layout = readFileSync(join(ROOT, "app/layout.tsx"), "utf8");
if (!layout.includes('themeColor: "#1a120d"')) fail('app/layout.tsx: themeColor ต้องเป็น "#1a120d"');

// ไฟล์ .tsx ทั้งหมดใต้ components/ และ app/
function tsxFiles(dir) {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return tsxFiles(path);
    return entry.name.endsWith(".tsx") ? [path] : [];
  });
}

const files = [...tsxFiles("components"), ...tsxFiles("app")].map((path) => relative(ROOT, join(ROOT, path)).split(sep).join("/"));
const inFolder = (file, folder) => file.startsWith(`${folder}/`);

// 4) ทองใช้กับการกระทำเท่านั้น ห้ามใช้เป็นสีไอคอน/ตัวหนังสือตกแต่ง
// 5) สิ่งที่กดได้ต้องสูงอย่างน้อย 44px (h-11) บรรทัดที่เตี้ยกว่าต้องเป็นของตกแต่งหรือโครงระหว่างโหลด
const SMALL = /\b(h|size)-(7|8|9|10)\b/;
const NOT_INTERACTIVE = [
  /animate-pulse/,
  /aria-hidden/,
  /^\s*<[A-Z]\w* className="[^"]*\bsize-/,
  // โลโก้ร้าน (วงกลมไอคอน หรือรูปโลโก้) เป็นของตกแต่งในลิงก์ที่สูง min-h-11
  /"grid size-9 shrink-0 place-items-center rounded-full"/,
  /"h-9 w-auto max-w-24 shrink-0 object-contain/,
  /size-10 shrink-0 place-items-center rounded-full bg-background/,
];

for (const file of files) {
  if (inFolder(file, "components/illustrations")) continue;
  const lines = readFileSync(join(ROOT, file), "utf8").split("\n");
  lines.forEach((line, index) => {
    const where = `${file}:${index + 1}`;
    if (line.includes("text-teak-gold")) fail(`${where}: ห้ามใช้ text-teak-gold (ทองใช้กับการกระทำเท่านั้น)`);
    if (!inFolder(file, "components/ui") && SMALL.test(line) && !NOT_INTERACTIVE.some((pattern) => pattern.test(line))) {
      fail(`${where}: สูงไม่ถึง 44px (${line.match(SMALL)[0]})`);
    }
  });
}

// 6) มุมโค้งตามสเปกข้อ 7.3: ป้าย 6px ปุ่ม/ช่องกรอก 10px รูปในการ์ด 12px การ์ด 16px
const themeBlock = css.match(/@theme inline\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
for (const [name, value] of Object.entries({ md: "6px", lg: "10px", xl: "12px", "2xl": "16px" })) {
  if (!new RegExp(`--radius-${name}:\\s*${value};`).test(themeBlock)) fail(`@theme: --radius-${name} ควรเป็น ${value}`);
}

const read = (file) => readFileSync(join(ROOT, file), "utf8");

// 7) กระจกฝ้าใช้ได้เฉพาะแถบที่ติดอยู่ด้านบน
const BLUR_ALLOWED = ["components/site-header.tsx", "components/catalog/category-nav.tsx"];
for (const file of files) {
  if (!BLUR_ALLOWED.includes(file) && read(file).includes("backdrop-blur")) fail(`${file}: ห้ามใช้ backdrop-blur (กระจกฝ้า)`);
}

// 8) ฉากหลังของแผงเลื่อนและหน้าต่างต้องมืดพอบนพื้นเข้ม
for (const file of ["components/ui/sheet.tsx", "components/ui/alert-dialog.tsx"]) {
  if (!read(file).includes("bg-black/60")) fail(`${file}: ฉากหลังต้องเป็น bg-black/60`);
}

// 9) ช่องกรอก: สีตัวอย่างของธีม และตัวหนังสือ 16px (iPhone ไม่ซูม)
for (const file of ["components/ui/input.tsx", "components/ui/textarea.tsx"]) {
  if (!read(file).includes("placeholder:text-placeholder")) fail(`${file}: ต้องใช้ placeholder:text-placeholder`);
}
if (read("components/ui/textarea.tsx").includes("md:text-sm")) fail("components/ui/textarea.tsx: ห้ามใช้ md:text-sm (ตัวหนังสือต้อง 16px)");

// 10) การ์ด (พื้น card มีขอบ ไม่ใช่ปุ่มสูงคงที่) มุม 16px · 11) ปุ่มตัวเลือกมุม 10px · 12) เงาเฉพาะชั้นที่ลอย
const SHADOW_ALLOWED = ["components/admin/dashboard/chart-tooltip.tsx", "components/staff/new-order-stamp.tsx"];
for (const file of files) {
  if (inFolder(file, "components/ui") || inFolder(file, "components/illustrations")) continue;
  read(file).split("\n").forEach((line, index) => {
    const where = `${file}:${index + 1}`;
    if (/\bbg-card\b/.test(line) && /\bborder\b/.test(line) && /\brounded-(sm|md|lg|xl)\b/.test(line) && !/\bh-\d+\b/.test(line)) {
      fail(`${where}: การ์ดต้องเป็น rounded-2xl (16px)`);
    }
    if (line.includes("has-checked:") && /\brounded-md\b/.test(line)) fail(`${where}: ปุ่มตัวเลือกต้องเป็น rounded-lg (10px)`);
    if (!SHADOW_ALLOWED.includes(file) && /\bshadow(-[\w[\]/(),_-]+)?\b/.test(line)) fail(`${where}: ห้ามใช้เงา (ใช้ได้เฉพาะชั้นที่ลอย)`);
  });
}

// 13) ลายไม้ฉลุใต้แถบหลังร้าน
if (!read("components/back-office/back-office-shell.tsx").includes('className="fretwork"')) {
  fail("components/back-office/back-office-shell.tsx: ต้องมีลายไม้ฉลุ (className=\"fretwork\") ใต้แถบหลังร้าน");
}

// 14) ตั๋วตราปั๊มเป็นกระดาษครีม (ชุดสีกลางวัน) ฉากหลังมืด ปุ่มมุม 10px
const stamp = read("components/staff/new-order-stamp.tsx");
if (!stamp.includes("daylight-art")) fail("components/staff/new-order-stamp.tsx: ตั๋วต้องใช้ daylight-art (กระดาษครีม)");
if (!stamp.includes("bg-black/60")) fail("components/staff/new-order-stamp.tsx: ฉากหลังต้องเป็น bg-black/60");
if (/\brounded-full\b/.test(stamp)) fail("components/staff/new-order-stamp.tsx: ห้ามใช้ rounded-full (ปุ่มมุม 10px)");
const daylight = css.match(/@utility daylight-art\s*\{([\s\S]*?)\}/)?.[1] ?? "";
for (const name of ["foreground", "card-foreground"]) {
  if (!new RegExp(`--${name}:\\s*#3b2418;`).test(daylight)) fail(`daylight-art: --${name} ควรเป็น #3b2418 (ตัวหนังสือเข้มบนกระดาษครีม)`);
}

// 15) keyframes ขยับได้แค่ transform/opacity (สเปกข้อ 8)
for (const [, name, body] of css.matchAll(/@keyframes ([\w-]+)\s*\{([\s\S]*?)\n\}/g)) {
  for (const [, prop] of body.matchAll(/([\w-]+)\s*:/g)) {
    if (!["transform", "opacity"].includes(prop)) fail(`@keyframes ${name}: ใช้ ${prop} ไม่ได้ (transform/opacity เท่านั้น)`);
  }
}

// 16) ทุก utility ที่มี animation ต้องนิ่งเมื่อตั้ง "ลดการเคลื่อนไหว"
const reducedMotion = [...css.matchAll(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/g)].map((m) => m[1]).join("\n");
for (const [, name, body] of css.matchAll(/@utility ([\w-]+)\s*\{([\s\S]*?)\n\}/g)) {
  if (/\banimation\s*:/.test(body) && !new RegExp(`\\.${name}\\b`).test(reducedMotion)) {
    fail(`@utility ${name}: มี animation แต่ไม่อยู่ในบล็อก prefers-reduced-motion`);
  }
}

// 17) animate-in นอก components/ui ต้องผ่าน motion-safe: · 18) อนิเมชันตามสเปกข้อ 8 ครบ
for (const file of files) {
  if (inFolder(file, "components/ui")) continue;
  read(file).split("\n").forEach((line, index) => {
    if (/(^|[\s"'`])animate-in\b/.test(line)) fail(`${file}:${index + 1}: animate-in ต้องเป็น motion-safe:animate-in`);
  });
}
for (const [file, needles] of Object.entries({
  "components/home/hero-section.tsx": ["shutter-leaf-left", "shutter-leaf-right"],
  "components/cart/cart-nav-link.tsx": ["cart-bump"],
  "app/(shop)/orders/[id]/page.tsx": ["FadeOnChange"],
})) {
  for (const needle of needles) if (!read(file).includes(needle)) fail(`${file}: ต้องมี ${needle} (อนิเมชันสเปกข้อ 8)`);
}

// 19) รูปพื้นหลังส่วนบนของหน้าแรก: ชั้นไล่เฉดใต้ตัวหนังสือต้องมืดพอ แม้รูปจะเป็นสีขาวล้วน (กรณีแย่สุด)
const heroSource = read("components/home/hero-section.tsx");
const overlay = heroSource.match(/\bvia-background\/(\d+)\b/);
if (!overlay) {
  fail("components/home/hero-section.tsx: ต้องมีชั้นไล่เฉด via-background/NN ทับรูปพื้นหลัง");
} else {
  const alpha = Number(overlay[1]) / 100;
  if (alpha < 0.85) fail(`hero-section: ความมืดใต้ตัวหนังสือ ${overlay[1]}% ต้อง ≥ 85%`);
  const underText = mix(tokens.background, "#ffffff", alpha);
  for (const fg of ["foreground", "muted-foreground", "gold-light"]) {
    const ratio = contrast(tokens[fg], underText);
    if (ratio < 4.5) fail(`hero-section: --${fg} บนพื้นหลังรูปขาว ${overlay[1]}% = ${ratio.toFixed(2)}:1 ต่ำกว่า 4.5:1`);
  }
}

if (failures.length > 0) {
  console.log(failures.join("\n"));
  console.log(`\nไม่ผ่าน ${failures.length} ข้อ`);
  process.exit(1);
}
console.log("theme ok");
