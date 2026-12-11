-- =====================================================================
-- ลูกค้าลบออร์เดอร์ที่ยกเลิกแล้วออกจาก "ออร์เดอร์ของฉัน"
-- ซ่อนเฉพาะในมุมมองของลูกค้า ข้อมูลของร้าน (หน้าสรุป จอพนักงาน สลิป) ยังอยู่ครบ
-- ต้องรัน 0001–0005 ก่อน
-- วิธีใช้: Supabase → SQL Editor → วางทั้งไฟล์ → Run   (รันซ้ำได้)
-- =====================================================================

alter table public.orders
  add column if not exists hidden_by_customer boolean not null default false;

-- ---------------------------------------------------------------------
-- ลูกค้าซ่อนออร์เดอร์ของตัวเองที่ยกเลิกแล้ว (กดซ้ำได้ไม่ error)
--   error: NOT_AUTHENTICATED, ORDER_NOT_FOUND, ORDER_NOT_CANCELLED
-- ไม่เปิดสิทธิ์ update ตาราง orders ให้ลูกค้า จึงแก้ได้แค่คอลัมน์นี้ผ่านฟังก์ชันนี้
-- ---------------------------------------------------------------------
create or replace function public.hide_my_order(p_order_id uuid)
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
  if v_order.status <> 'cancelled' then
    raise exception 'ORDER_NOT_CANCELLED';
  end if;

  update public.orders set hidden_by_customer = true where id = p_order_id;
end;
$$;

revoke execute on function public.hide_my_order(uuid) from public, anon;
grant execute on function public.hide_my_order(uuid) to authenticated;
