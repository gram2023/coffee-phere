import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
