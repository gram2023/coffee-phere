import type { NextConfig } from "next";

// รูปเมนู/เมล็ด/บรรยากาศเก็บใน Supabase Storage ของโปรเจกต์นี้
// อนุญาตให้ next/image ย่อรูปเฉพาะจากที่อยู่นี้เท่านั้น (ไม่เปิดให้ทุกเว็บ)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseUrl
      ? [new URL(`${supabaseUrl}/storage/v1/object/public/**`)]
      : [],
  },
  /* config options here */
  // ให้มือถือในวง Wi-Fi เดียวกันเปิดเว็บโหมด dev ผ่าน IP ของคอมได้ (มีผลเฉพาะ npm run dev)
  // ถ้า IP ของคอมเปลี่ยน ให้แก้ตรงนี้ แล้วปิด/เปิด npm run dev ใหม่
  allowedDevOrigins: ["192.168.1.103"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
