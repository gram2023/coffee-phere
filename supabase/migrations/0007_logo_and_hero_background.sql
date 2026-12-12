-- =====================================================================
-- รูปโลโก้ร้าน และรูปพื้นหลังส่วนบนของหน้าแรก (แอดมินอัปโหลดที่ /admin/home)
-- รูปเก็บใน bucket "gallery" เดิม (แอดมินเท่านั้นที่อัปโหลดได้ ทุกคนเห็นได้)
-- ต้องรัน 0001–0006 ก่อน
-- วิธีใช้: Supabase → SQL Editor → วางทั้งไฟล์ → Run   (รันซ้ำได้)
-- =====================================================================

alter table public.shop_info
  add column if not exists logo_image_path text check (char_length(logo_image_path) <= 300);

alter table public.shop_info
  add column if not exists hero_background_path text check (char_length(hero_background_path) <= 300);
