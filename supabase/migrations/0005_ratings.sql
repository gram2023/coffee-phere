-- =====================================================================
-- Phase 6.1: ลูกค้ากด "รับสินค้าแล้ว" และให้คะแนนความพึงพอใจ 0–10
-- ต้องรัน 0001–0004 ก่อน
-- วิธีใช้: Supabase → SQL Editor → วางทั้งไฟล์ → Run   (รันซ้ำได้)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) คะแนนความพึงพอใจ (1 ออร์เดอร์ให้ได้ 1 ครั้ง แก้ทีหลังไม่ได้)
-- ---------------------------------------------------------------------
create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete cascade,
  -- ถ้าลบบัญชีลูกค้า คะแนนยังอยู่เป็นสถิติของร้าน
  user_id uuid references auth.users (id) on delete set null,
  -- 0 = ไม่พอใจเลย, 10 = พอใจมากที่สุด
  score smallint not null check (score between 0 and 10),
  comment text check (char_length(comment) <= 500),
  created_at timestamptz not null default now()
);

create index if not exists ratings_created_idx on public.ratings (created_at desc);

grant select on public.ratings to authenticated;
alter table public.ratings enable row level security;

-- ลูกค้าเห็นคะแนนที่ตัวเองให้ แอดมินเห็นทั้งหมด (ไม่มี policy เขียน: ให้คะแนนผ่านฟังก์ชันเท่านั้น)
drop policy if exists "ratings: owner or admin can read" on public.ratings;
create policy "ratings: owner or admin can read"
  on public.ratings for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.current_app_role()) = 'admin'
  );

-- ---------------------------------------------------------------------
-- 2) ลูกค้ากด "รับสินค้าแล้ว": พร้อมรับ / กำลังจัดส่ง → ส่งมอบแล้ว
--    ถ้าพนักงานปิดออร์เดอร์ไปก่อนแล้ว ถือว่าสำเร็จ (ไม่แจ้ง error)
--    error: NOT_AUTHENTICATED, ORDER_NOT_FOUND, ORDER_NOT_READY
-- ---------------------------------------------------------------------
create or replace function public.confirm_order_received(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_order public.orders;
begin
  if v_user is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  select * into v_order from public.orders where id = p_order_id and user_id = v_user for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_order.status = 'completed' then
    return;
  end if;
  if v_order.status not in ('ready', 'delivering') then
    raise exception 'ORDER_NOT_READY';
  end if;

  update public.orders set status = 'completed' where id = p_order_id;
end;
$$;

revoke execute on function public.confirm_order_received(uuid) from public, anon;
grant execute on function public.confirm_order_received(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 3) ให้คะแนน (เฉพาะออร์เดอร์ของตัวเองที่ส่งมอบแล้ว)
--    error: NOT_AUTHENTICATED, ORDER_NOT_FOUND, ORDER_NOT_COMPLETED, INVALID_SCORE, ALREADY_RATED
-- ---------------------------------------------------------------------
create or replace function public.submit_rating(p_order_id uuid, p_score integer, p_comment text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_order public.orders;
  v_comment text := nullif(btrim(coalesce(p_comment, '')), '');
  v_inserted integer;
begin
  if v_user is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  select * into v_order from public.orders where id = p_order_id and user_id = v_user;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_order.status <> 'completed' then
    raise exception 'ORDER_NOT_COMPLETED';
  end if;
  if p_score is null or p_score not between 0 and 10 then
    raise exception 'INVALID_SCORE';
  end if;

  insert into public.ratings (order_id, user_id, score, comment)
    values (p_order_id, v_user, p_score, left(v_comment, 500))
    on conflict (order_id) do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then
    raise exception 'ALREADY_RATED';
  end if;
end;
$$;

revoke execute on function public.submit_rating(uuid, integer, text) from public, anon;
grant execute on function public.submit_rating(uuid, integer, text) to authenticated;
