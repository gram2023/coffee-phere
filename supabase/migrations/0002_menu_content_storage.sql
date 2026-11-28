-- =====================================================================
-- Phase 3: เมนูเครื่องดื่ม เมล็ดกาแฟ เนื้อหาหน้าแรก และที่เก็บรูป
-- ต้องรัน 0001_profiles_and_roles.sql ก่อน (ใช้ฟังก์ชัน current_app_role)
-- วิธีใช้: Supabase → SQL Editor → วางทั้งไฟล์ → Run   (รันซ้ำได้)
--
-- กฎสิทธิ์ของทุกตารางในไฟล์นี้:
--   อ่าน  = ทุกคน (รวมคนที่ยังไม่ล็อกอิน เพราะหน้าแรกต้องแสดงได้)
--   เขียน = แอดมินเท่านั้น
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0) ฟังก์ชันบันทึกเวลาแก้ไขล่าสุด (ใช้ร่วมกันหลายตาราง)
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 1) เมนูเครื่องดื่ม
--    ราคา ร้อน/เย็น/ปั่น แยกช่อง (บาท) ช่องที่ว่าง = ไม่มีแบบนั้นขาย
--    ต้องมีราคาอย่างน้อย 1 แบบ
-- ---------------------------------------------------------------------
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  description text check (char_length(description) <= 300),
  category text not null default 'กาแฟ' check (char_length(category) between 1 and 40),
  price_hot integer check (price_hot between 1 and 10000),
  price_iced integer check (price_iced between 1 and 10000),
  price_frappe integer check (price_frappe between 1 and 10000),
  -- ให้ลูกค้าเลือกระดับความหวานได้ไหม (เช่น เอสเปรสโซ่ไม่ต้องเลือก)
  sweetness_enabled boolean not null default true,
  -- path ของรูปใน Storage bucket "menu" (ไม่เก็บ URL เต็ม จะได้ย้ายโดเมนได้)
  image_path text check (char_length(image_path) <= 300),
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint menu_items_has_price
    check (coalesce(price_hot, price_iced, price_frappe) is not null)
);

comment on table public.menu_items is 'เมนูเครื่องดื่ม ราคาแยกร้อน/เย็น/ปั่น';

-- ---------------------------------------------------------------------
-- 2) เมล็ดกาแฟ
-- ---------------------------------------------------------------------
create table if not exists public.coffee_beans (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  description text check (char_length(description) <= 300),
  bean_type text not null check (bean_type in ('arabica', 'robusta', 'blend')),
  origin text not null check (char_length(origin) between 1 and 120),
  roast_level text not null check (roast_level in ('light', 'medium', 'dark')),
  -- กลิ่นรสเด่น เช่น "คาราเมล ช็อกโกแลต ถั่วอบ"
  tasting_notes text check (char_length(tasting_notes) <= 120),
  pack_size_g integer not null check (pack_size_g between 1 and 10000),
  price integer not null check (price between 1 and 100000),
  stock integer not null default 0 check (stock >= 0),
  image_path text check (char_length(image_path) <= 300),
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.coffee_beans is 'เมล็ดกาแฟคั่วสำหรับขาย stock = 0 จะแสดงว่าหมด';

-- ---------------------------------------------------------------------
-- 3) ข้อมูลร้าน (มีแถวเดียวเสมอ id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.shop_info (
  id smallint primary key default 1 check (id = 1),
  name text not null check (char_length(name) between 1 and 80),
  -- หัวข้อใหญ่หน้าแรก เว้นวรรคตรงที่ยอมให้ขึ้นบรรทัดใหม่ได้
  tagline text not null check (char_length(tagline) between 1 and 80),
  hero_text text check (char_length(hero_text) <= 300),
  -- แนะนำร้าน: แต่ละย่อหน้าคั่นด้วยบรรทัดว่าง
  intro text check (char_length(intro) <= 2000),
  -- จุดเด่นร้าน: [{ "icon": "flame|mountain|wifi", "title": "...", "description": "..." }]
  highlights jsonb not null default '[]'::jsonb check (jsonb_typeof(highlights) = 'array'),
  address text check (char_length(address) <= 300),
  phone text check (char_length(phone) <= 20),
  line_id text check (char_length(line_id) <= 50),
  -- เวลาเปิดปิด: [{ "days": "จันทร์ – ศุกร์", "time": "07:00 – 18:00 น." }]
  open_hours jsonb not null default '[]'::jsonb check (jsonb_typeof(open_hours) = 'array'),
  map_url text check (map_url is null or map_url ~ '^https://'),
  -- รูปใหญ่หน้าแรก (bucket "gallery") ว่าง = ใช้ภาพวาด
  hero_image_path text check (char_length(hero_image_path) <= 300),
  updated_at timestamptz not null default now()
);

comment on table public.shop_info is 'ข้อมูลร้านสำหรับหน้าแรกและ footer (แถวเดียว)';

-- ---------------------------------------------------------------------
-- 4) รูปบรรยากาศร้าน (ถ้ายังไม่มีรูป หน้าแรกจะแสดงภาพวาดแทน)
-- ---------------------------------------------------------------------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  image_path text not null check (char_length(image_path) <= 300),
  caption text not null check (char_length(caption) between 1 and 120),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 5) รีวิวร้าน (แอดมินคัดมาแสดง ซ่อนได้ด้วย is_visible)
-- ---------------------------------------------------------------------
create table if not exists public.shop_reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_name text not null check (char_length(reviewer_name) between 1 and 60),
  content text not null check (char_length(content) between 1 and 500),
  stars smallint not null check (stars between 1 and 5),
  visited_on date,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 6) อัปเดตเวลาแก้ไขอัตโนมัติ
-- ---------------------------------------------------------------------
drop trigger if exists set_updated_at on public.menu_items;
create trigger set_updated_at before update on public.menu_items
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.coffee_beans;
create trigger set_updated_at before update on public.coffee_beans
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.shop_info;
create trigger set_updated_at before update on public.shop_info
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 7) สิทธิ์การเข้าถึงผ่าน API (ใส่ไว้ชัด ๆ เผื่อโปรเจกต์ไม่ได้เปิดให้อัตโนมัติ)
-- ---------------------------------------------------------------------
grant select on public.menu_items, public.coffee_beans, public.shop_info,
  public.gallery_images, public.shop_reviews to anon, authenticated;
grant insert, update, delete on public.menu_items, public.coffee_beans, public.shop_info,
  public.gallery_images, public.shop_reviews to authenticated;

-- ---------------------------------------------------------------------
-- 8) Row Level Security (RLS)
--    grant ข้างบนแค่เปิดประตู RLS คือคนเฝ้าประตูที่ตัดสินว่าใครทำอะไรได้จริง
-- ---------------------------------------------------------------------
alter table public.menu_items enable row level security;
alter table public.coffee_beans enable row level security;
alter table public.shop_info enable row level security;
alter table public.gallery_images enable row level security;
alter table public.shop_reviews enable row level security;

-- เมนู
drop policy if exists "menu_items: anyone can read" on public.menu_items;
create policy "menu_items: anyone can read"
  on public.menu_items for select to anon, authenticated
  using (true);

drop policy if exists "menu_items: admin can write" on public.menu_items;
create policy "menu_items: admin can write"
  on public.menu_items for all to authenticated
  using ((select public.current_app_role()) = 'admin')
  with check ((select public.current_app_role()) = 'admin');

-- เมล็ดกาแฟ
drop policy if exists "coffee_beans: anyone can read" on public.coffee_beans;
create policy "coffee_beans: anyone can read"
  on public.coffee_beans for select to anon, authenticated
  using (true);

drop policy if exists "coffee_beans: admin can write" on public.coffee_beans;
create policy "coffee_beans: admin can write"
  on public.coffee_beans for all to authenticated
  using ((select public.current_app_role()) = 'admin')
  with check ((select public.current_app_role()) = 'admin');

-- ข้อมูลร้าน
drop policy if exists "shop_info: anyone can read" on public.shop_info;
create policy "shop_info: anyone can read"
  on public.shop_info for select to anon, authenticated
  using (true);

drop policy if exists "shop_info: admin can write" on public.shop_info;
create policy "shop_info: admin can write"
  on public.shop_info for all to authenticated
  using ((select public.current_app_role()) = 'admin')
  with check ((select public.current_app_role()) = 'admin');

-- รูปบรรยากาศ
drop policy if exists "gallery_images: anyone can read" on public.gallery_images;
create policy "gallery_images: anyone can read"
  on public.gallery_images for select to anon, authenticated
  using (true);

drop policy if exists "gallery_images: admin can write" on public.gallery_images;
create policy "gallery_images: admin can write"
  on public.gallery_images for all to authenticated
  using ((select public.current_app_role()) = 'admin')
  with check ((select public.current_app_role()) = 'admin');

-- รีวิว: คนทั่วไปเห็นเฉพาะที่เปิดแสดง แอดมินเห็นทั้งหมด
drop policy if exists "shop_reviews: anyone can read visible" on public.shop_reviews;
create policy "shop_reviews: anyone can read visible"
  on public.shop_reviews for select to anon, authenticated
  using (is_visible);

drop policy if exists "shop_reviews: admin can write" on public.shop_reviews;
create policy "shop_reviews: admin can write"
  on public.shop_reviews for all to authenticated
  using ((select public.current_app_role()) = 'admin')
  with check ((select public.current_app_role()) = 'admin');

-- ---------------------------------------------------------------------
-- 9) ที่เก็บรูป (Storage) 3 ที่: menu, beans, gallery
--    public = ใครก็เปิดดูรูปได้ผ่านลิงก์ (รูปสินค้าต้องให้ลูกค้าเห็น)
--    จำกัดไฟล์ละไม่เกิน 5 MB และรับเฉพาะ JPG / PNG / WebP
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('menu', 'menu', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('beans', 'beans', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('gallery', 'gallery', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- อัปโหลด แก้ ลบ และดูรายการไฟล์ได้เฉพาะแอดมิน (การเปิดดูรูปผ่านลิงก์ไม่ต้องใช้ policy นี้)
drop policy if exists "shop images: admin can list" on storage.objects;
create policy "shop images: admin can list"
  on storage.objects for select to authenticated
  using (
    bucket_id in ('menu', 'beans', 'gallery')
    and (select public.current_app_role()) = 'admin'
  );

drop policy if exists "shop images: admin can upload" on storage.objects;
create policy "shop images: admin can upload"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('menu', 'beans', 'gallery')
    and (select public.current_app_role()) = 'admin'
  );

drop policy if exists "shop images: admin can update" on storage.objects;
create policy "shop images: admin can update"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('menu', 'beans', 'gallery')
    and (select public.current_app_role()) = 'admin'
  )
  with check (
    bucket_id in ('menu', 'beans', 'gallery')
    and (select public.current_app_role()) = 'admin'
  );

drop policy if exists "shop images: admin can delete" on storage.objects;
create policy "shop images: admin can delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('menu', 'beans', 'gallery')
    and (select public.current_app_role()) = 'admin'
  );
