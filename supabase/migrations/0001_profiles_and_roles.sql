-- =====================================================================
-- Phase 2: ตาราง profiles + สิทธิ์ผู้ใช้ (role) + RLS
-- วิธีใช้: เปิด Supabase Dashboard → SQL Editor → วางทั้งไฟล์ → กด Run
-- รันซ้ำได้ (ใช้ if not exists / or replace / drop ... if exists)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) ชนิดข้อมูล role: ลูกค้า / พนักงาน / แอดมิน
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type public.app_role as enum ('customer', 'staff', 'admin');
  end if;
end
$$;

-- ---------------------------------------------------------------------
-- 2) ตาราง profiles (1 แถวต่อ 1 บัญชีใน auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text check (char_length(full_name) <= 100),
  phone text check (char_length(phone) <= 20),
  address text check (char_length(address) <= 500),
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'ข้อมูลสมาชิกและสิทธิ์ (role) ผูกกับ auth.users';

-- ---------------------------------------------------------------------
-- 3) ฟังก์ชันอ่าน role ของคนที่ล็อกอินอยู่
--    security definer = อ่านตาราง profiles ได้โดยไม่ติด RLS
--    (ถ้าไม่ทำแบบนี้ policy ที่เรียกตาราง profiles ซ้ำจะวนไม่จบ)
-- ---------------------------------------------------------------------
create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = (select auth.uid());
$$;

revoke execute on function public.current_app_role() from public, anon;
grant execute on function public.current_app_role() to authenticated;

-- ---------------------------------------------------------------------
-- 4) รับสมัครเฉพาะอีเมล @gmail.com
--    กันที่ฐานข้อมูล เพราะการเช็กในหน้าเว็บอย่างเดียวถูกข้ามได้
--    (คนที่เรียก API ของ Supabase ตรง ๆ จะไม่ผ่านหน้าเว็บ)
--    ใช้กับทั้งการสมัครด้วยอีเมลและการเข้าสู่ระบบด้วย Google ครั้งแรก
-- ---------------------------------------------------------------------
create or replace function public.enforce_gmail_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or lower(new.email) !~ '^[^@\s]+@gmail\.com$' then
    raise exception 'GMAIL_ONLY: รับสมัครเฉพาะอีเมล @gmail.com';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_gmail_signup on auth.users;
create trigger enforce_gmail_signup
  before insert on auth.users
  for each row execute function public.enforce_gmail_signup();

-- ---------------------------------------------------------------------
-- 5) สร้าง profile อัตโนมัติเมื่อมีบัญชีใหม่
--    ชื่อมาจากฟอร์มสมัคร (full_name) หรือจากบัญชี Google (full_name / name)
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    left(
      nullif(
        trim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')),
        ''
      ),
      100
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- เติม profile ให้บัญชีที่สมัครไว้ก่อนรันไฟล์นี้ (ถ้ามี)
insert into public.profiles (id, email, full_name)
select
  u.id,
  u.email,
  left(nullif(trim(coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')), ''), 100)
from auth.users u
where u.email is not null
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 6) กันแก้คอลัมน์สำคัญ
--    - role: เปลี่ยนได้เฉพาะแอดมิน (หรือคนที่รัน SQL ใน Dashboard)
--    - id, email: ห้ามแก้ผ่านเว็บ
--    คนที่รันใน SQL Editor ไม่มี auth.uid() จึงตั้งแอดมินคนแรกได้
-- ---------------------------------------------------------------------
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    if new.id is distinct from old.id or new.email is distinct from old.email then
      raise exception 'ไม่สามารถแก้ไข id หรือ email ได้';
    end if;

    if new.role is distinct from old.role
       and public.current_app_role() is distinct from 'admin' then
      raise exception 'เฉพาะแอดมินเท่านั้นที่เปลี่ยนสิทธิ์ผู้ใช้ได้';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists protect_profile_columns on public.profiles;
create trigger protect_profile_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ---------------------------------------------------------------------
-- 7) Row Level Security (RLS): ใครเห็น/แก้แถวไหนได้บ้าง
--    ไม่มี policy insert/delete = ผ่านเว็บทำไม่ได้
--    (สร้างผ่าน trigger ข้อ 5 และลบตามบัญชีใน auth.users)
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

-- พนักงานต้องเห็นชื่อ เบอร์ และที่อยู่ลูกค้าเพื่อทำออร์เดอร์และจัดส่ง
drop policy if exists "profiles: staff and admin read all" on public.profiles;
create policy "profiles: staff and admin read all"
  on public.profiles for select
  to authenticated
  using ((select public.current_app_role()) in ('staff', 'admin'));

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "profiles: admin update all" on public.profiles;
create policy "profiles: admin update all"
  on public.profiles for update
  to authenticated
  using ((select public.current_app_role()) = 'admin')
  with check ((select public.current_app_role()) = 'admin');

-- =====================================================================
-- ตั้งแอดมินคนแรก (รันแยกทีหลัง หลังจากสมัครสมาชิกด้วยอีเมลของคุณแล้ว):
--
--   update public.profiles set role = 'admin' where email = 'อีเมลของคุณ@gmail.com';
-- =====================================================================
