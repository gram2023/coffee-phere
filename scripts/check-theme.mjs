// ตรวจธีม "สักทองยามค่ำ" (docs/superpowers/specs/2026-12-01-dark-teak-redesign-design.md)
// รัน: node scripts/check-theme.mjs   ผ่าน = พิมพ์ "theme ok" / ไม่ผ่าน = พิมพ์ทุกข้อแล้วจบด้วย exit 1
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.cwd();
const failures = [];
const fail = (message) => failures.push(message);

// 1) ค่าตัวแปรใน :root ต้องตรงกับเอกสารออกแบบ
const EXPECTED_TOKENS = {
  // "ครีมคาราเมล" (docs/superpowers/specs/2026-12-13-coffee-cream-redesign-design.md ข้อ 3)
  background: "#faf5ee",
  foreground: "#2b1d14",
  card: "#ffffff",
  "card-foreground": "#2b1d14",
  popover: "#ffffff",
  "popover-foreground": "#2b1d14",
  primary: "#c08a4e",
  "primary-foreground": "#2b1d14",
  secondary: "#f3e6d6",
  "secondary-foreground": "#2b1d14",
  muted: "#f3e6d6",
  "muted-foreground": "#6f5848",
  accent: "#f3e6d6",
  "accent-foreground": "#2b1d14",
  destructive: "#9f1c1c",
  border: "#ead9c6",
  input: "#9a7b5f",
  // น้ำตาลเข้ม: วงโฟกัสโปร่ง 50% บนพื้นสว่างต้องได้ 3:1 (ข้อ 2b)
  ring: "#2b1d14",
  teak: "#2b1d14",
  "teak-foreground": "#f6ece0",
  "teak-gold": "#c08a4e",
  rose: "#f6d9c4",
  "rose-foreground": "#2b1d14",
  shutter: "#2c6649",
  "shutter-foreground": "#ffffff",
  star: "#b7791f",
  "gold-light": "#e3b778",
  indigo: "#6b4226",
  "indigo-foreground": "#ffffff",
  placeholder: "#765c47",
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
  ...["background", "card", "popover", "secondary"].flatMap((bg) => [
    ["foreground", bg, 4.5],
    ["muted-foreground", bg, 4.5],
    ["placeholder", bg, 4.5],
    ["destructive", bg, 4.5],
    ["shutter", bg, 4.5],
    ["input", bg, 3],
  ]),
  ["primary-foreground", "primary", 4.5],
  ["shutter-foreground", "shutter", 4.5],
  ["indigo-foreground", "indigo", 4.5],
  ["rose-foreground", "rose", 4.5],
  ["teak-foreground", "teak", 4.5],
  ["star", "card", 3],
  // คำตัวเขียนบนพื้นเข้ม (ส่วนบนของหน้าแรก)
  ["gold-light", "teak", 4.5],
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

// 2c) ตัวหนังสือบนพื้นสีเดียวกันแบบโปร่ง: ปุ่ม destructive ของ shadcn (/10 ปกติ /20 ตอนชี้) ป้ายสถานะ และกล่องแจ้งผลสำเร็จ (/10)
for (const [token, alpha] of [["destructive", 0.2], ["shutter", 0.1]]) {
  for (const bg of ["background", "card", "secondary"]) {
    if (!isHex(tokens[token]) || !isHex(tokens[bg])) continue;
    const ratio = contrast(tokens[token], mix(tokens[token], tokens[bg], alpha));
    if (ratio < 4.5) fail(`--${token} บนพื้น ${token} โปร่ง ${alpha * 100}% (ทับ --${bg}) = ${ratio.toFixed(2)}:1 ต่ำกว่า 4.5:1`);
  }
}

// 2d) แถบเข้ม (@utility dark-surface): ชิ้นส่วนข้างในใช้ตัวแปรเดิม จึงต้องตรวจค่าในบล็อกนี้ด้วย
const DARK_SURFACE = {
  background: "#2b1d14",
  card: "#3a2a1f",
  popover: "#3a2a1f",
  secondary: "#3a2a1f",
  muted: "#3a2a1f",
  accent: "#3a2a1f",
  foreground: "#f6ece0",
  "card-foreground": "#f6ece0",
  "popover-foreground": "#f6ece0",
  "secondary-foreground": "#f6ece0",
  "accent-foreground": "#f6ece0",
  "muted-foreground": "#d6c2ad",
  border: "#4a372a",
  input: "#a88a6e",
  ring: "#f6ece0",
  placeholder: "#b59c86",
};
const darkBlock = css.match(/@utility dark-surface\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const dark = Object.fromEntries([...darkBlock.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, n, v]) => [n, v.trim().toLowerCase()]));
for (const [name, expected] of Object.entries(DARK_SURFACE)) {
  if (dark[name] !== expected) fail(`dark-surface: --${name} ควรเป็น ${expected} แต่เป็น ${dark[name] ?? "(ไม่มี)"}`);
}
if (isHex(dark.background) && isHex(dark.card)) {
  for (const bg of ["background", "card"]) {
    for (const [fg, minimum] of [["foreground", 4.5], ["muted-foreground", 4.5], ["placeholder", 4.5], ["input", 3]]) {
      if (isHex(dark[fg]) && contrast(dark[fg], dark[bg]) < minimum) fail(`dark-surface: --${fg} บน --${bg} ต่ำกว่า ${minimum}:1`);
    }
    if (isHex(dark.ring) && contrast(mix(dark.ring, dark[bg], 0.5), dark[bg]) < 3) fail(`dark-surface: วงโฟกัส 50% บน --${bg} ต่ำกว่า 3:1`);
    if (contrast(tokens["gold-light"], dark[bg]) < 4.5) fail(`dark-surface: --gold-light บน --${bg} ต่ำกว่า 4.5:1`);
  }
}

for (const bg of ["background", "card", "popover"]) {
  if (!isHex(tokens.ring) || !isHex(tokens[bg])) continue;
  const ratio = contrast(mix(tokens.ring, tokens[bg], 0.5), tokens[bg]);
  if (ratio < 3) fail(`วงโฟกัส (--ring 50%) บน --${bg} = ${ratio.toFixed(2)}:1 ต่ำกว่า 3:1`);
}

// 3) สีแถบเบราว์เซอร์บนมือถือ
const layout = readFileSync(join(ROOT, "app/layout.tsx"), "utf8");
if (!layout.includes('themeColor: "#2b1d14"')) fail('app/layout.tsx: themeColor ต้องเป็น "#2b1d14" (แถบเมนูเข้ม)');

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
  // ส่วนบนตามรูปตัวอย่าง: ตัวเขียนลายมือ เมล็ดกาแฟตกแต่ง และแถบเข้ม (ไม่มีบานเฟี้ยมแล้ว)
  "components/home/hero-section.tsx": ["font-script", "coffee-bean", "dark-surface"],
  "components/cart/cart-nav-link.tsx": ["cart-bump"],
  "app/(shop)/orders/[id]/page.tsx": ["FadeOnChange"],
})) {
  for (const needle of needles) if (!read(file).includes(needle)) fail(`${file}: ต้องมี ${needle}`);
}

// 19) รูปพื้นหลังส่วนบนของหน้าแรก (แถบเข้ม): ชั้นไล่เฉดสีน้ำตาลใต้ตัวหนังสือต้องทึบพอ แม้รูปจะเป็นสีขาวล้วน (กรณีแย่สุด)
const heroSource = read("components/home/hero-section.tsx");
const overlay = heroSource.match(/\bvia-teak\/(\d+)\b/);
if (!overlay) {
  fail("components/home/hero-section.tsx: ต้องมีชั้นไล่เฉด via-teak/NN ทับรูปพื้นหลัง");
} else if (isHex(dark.foreground) && isHex(dark["muted-foreground"])) {
  const alpha = Number(overlay[1]) / 100;
  if (alpha < 0.85) fail(`hero-section: ความทึบใต้ตัวหนังสือ ${overlay[1]}% ต้อง ≥ 85%`);
  const underText = mix(tokens.teak, "#ffffff", alpha);
  for (const [color, label, minimum] of [[dark.foreground, "ตัวหนังสือ", 4.5], [dark["muted-foreground"], "ตัวหนังสือรอง", 4.5], [tokens["gold-light"], "คำตัวเขียน", 3]]) {
    const ratio = contrast(color, underText);
    if (ratio < minimum) fail(`hero-section: ${label} บนรูปขาวทับไล่เฉด ${overlay[1]}% = ${ratio.toFixed(2)}:1 ต่ำกว่า ${minimum}:1`);
  }
}

if (failures.length > 0) {
  console.log(failures.join("\n"));
  console.log(`\nไม่ผ่าน ${failures.length} ข้อ`);
  process.exit(1);
}
console.log("theme ok");
