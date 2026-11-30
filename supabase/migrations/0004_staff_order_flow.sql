-- =====================================================================
-- Phase 5.1: พนักงานเปลี่ยนสถานะออร์เดอร์ ปฏิเสธสลิป และ realtime
-- ต้องรัน 0001–0003 ก่อน
-- วิธีใช้: Supabase → SQL Editor → วางทั้งไฟล์ → Run   (รันซ้ำได้)
--
-- ลำดับสถานะที่พนักงานเปลี่ยนได้:
--   paid ──ยืนยันสลิป──▶ accepted ──เริ่มทำ──▶ preparing ──▶ ready (รับที่ร้าน) ──▶ completed
--     │                                                  └─▶ delivering (จัดส่ง) ──▶ completed
--     └──ปฏิเสธสลิป──▶ rejected ──ลูกค้าแนบสลิปใหม่──▶ paid   (หรือลูกค้ายกเลิกเอง)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) เหตุผลที่ปฏิเสธสลิป (ลูกค้าเห็นในหน้าออร์เดอร์ พนักงานเห็นเมื่อลูกค้าแนบใหม่)
-- ---------------------------------------------------------------------
alter table public.orders
  add column if not exists reject_reason text check (char_length(reject_reason) <= 200);

-- ---------------------------------------------------------------------
-- 2) พนักงาน/แอดมินเปลี่ยนสถานะ (เปลี่ยนได้เฉพาะตามลำดับด้านบน)
--    error: NOT_AUTHORIZED, ORDER_NOT_FOUND, INVALID_TRANSITION, REASON_REQUIRED
--    ถ้าพนักงาน 2 คนกดพร้อมกัน คนที่สองจะได้ INVALID_TRANSITION (สถานะเปลี่ยนไปแล้ว)
-- ---------------------------------------------------------------------
create or replace function public.staff_set_order_status(
  p_order_id uuid,
  p_next public.order_status,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role public.app_role := public.current_app_role();
  v_order public.orders;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  if v_role is null or v_role not in ('staff', 'admin') then
    raise exception 'NOT_AUTHORIZED';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if not (
       (v_order.status = 'paid' and p_next in ('accepted', 'rejected'))
    or (v_order.status = 'accepted' and p_next = 'preparing')
    or (v_order.status = 'preparing' and p_next = 'ready' and v_order.fulfillment = 'pickup')
    or (v_order.status = 'preparing' and p_next = 'delivering' and v_order.fulfillment = 'delivery')
    or (v_order.status in ('ready', 'delivering') and p_next = 'completed')
  ) then
    raise exception 'INVALID_TRANSITION';
  end if;

  if p_next = 'rejected' and v_reason is null then
    raise exception 'REASON_REQUIRED';
  end if;

  update public.orders
    set status = p_next,
        reject_reason = case when p_next = 'rejected' then left(v_reason, 200) else reject_reason end
    where id = p_order_id;
end;
$$;

revoke execute on function public.staff_set_order_status(uuid, public.order_status, text)
  from public, anon;
grant execute on function public.staff_set_order_status(uuid, public.order_status, text)
  to authenticated;

-- ---------------------------------------------------------------------
-- 3) ลูกค้าแนบสลิปใหม่ได้เมื่อถูกปฏิเสธ (เดิมแนบได้เฉพาะตอนรอชำระ)
--    error: NOT_AUTHENTICATED, ORDER_NOT_FOUND, ORDER_NOT_PENDING, INVALID_SLIP
-- ---------------------------------------------------------------------
create or replace function public.submit_payment_slip(p_order_id uuid, p_slip_path text)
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
  if v_order.status not in ('pending_payment', 'rejected') then
    raise exception 'ORDER_NOT_PENDING';
  end if;

  -- สลิปต้องอยู่ในโฟลเดอร์ของลูกค้าคนนี้และออร์เดอร์นี้ และต้องอัปโหลดแล้วจริง
  if p_slip_path is null
     or p_slip_path not like v_user::text || '/' || p_order_id::text || '/%'
     or not exists (
       select 1 from storage.objects
       where bucket_id = 'slips' and name = p_slip_path
     ) then
    raise exception 'INVALID_SLIP';
  end if;

  -- reject_reason เก็บไว้ พนักงานจะได้รู้ว่าเป็นสลิปที่แนบใหม่
  update public.orders
    set slip_path = p_slip_path, status = 'paid', paid_at = now()
    where id = p_order_id;
end;
$$;

-- ---------------------------------------------------------------------
-- 4) ลูกค้ายกเลิกได้ทั้งตอนรอชำระ และตอนสลิปถูกปฏิเสธ (คืนสต็อกเมล็ดกาแฟให้)
--    error: NOT_AUTHENTICATED, ORDER_NOT_FOUND, ORDER_NOT_PENDING
-- ---------------------------------------------------------------------
create or replace function public.cancel_my_order(p_order_id uuid)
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
  if v_order.status not in ('pending_payment', 'rejected') then
    raise exception 'ORDER_NOT_PENDING';
  end if;

  update public.coffee_beans b
    set stock = b.stock + returned.quantity
    from (
      select item_id, sum(quantity)::integer as quantity
      from public.order_items
      where order_id = p_order_id and item_type = 'bean' and item_id is not null
      group by item_id
    ) as returned
    where b.id = returned.item_id;

  update public.orders set status = 'cancelled' where id = p_order_id;
end;
$$;

-- ---------------------------------------------------------------------
-- 5) อัปโหลดสลิปได้ทั้งตอนรอชำระ และตอนสลิปถูกปฏิเสธ
-- ---------------------------------------------------------------------
drop policy if exists "slips: owner can upload" on storage.objects;
create policy "slips: owner can upload"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'slips'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.orders o
      where o.id::text = (storage.foldername(name))[2]
        and o.user_id = (select auth.uid())
        and o.status in ('pending_payment', 'rejected')
    )
  );

-- ---------------------------------------------------------------------
-- 6) เปิด Realtime บนตาราง orders
--    ใครจะได้รับการเปลี่ยนแปลงแถวไหน เป็นไปตาม RLS เดิม:
--    ลูกค้าได้เฉพาะออร์เดอร์ตัวเอง พนักงาน/แอดมินได้ทุกออร์เดอร์
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end
$$;
