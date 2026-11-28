-- =====================================================================
-- Phase 4: ออร์เดอร์ รายการสินค้า การตั้งค่าชำระเงิน และสลิปโอนเงิน
-- ต้องรัน 0001 และ 0002 ก่อน
-- วิธีใช้: Supabase → SQL Editor → วางทั้งไฟล์ → Run   (รันซ้ำได้)
--
-- หลักความปลอดภัย:
--   - ลูกค้าสร้าง/ยกเลิก/แนบสลิป ผ่านฟังก์ชันในฐานข้อมูลเท่านั้น (ไม่มีสิทธิ์เขียนตารางตรง ๆ)
--   - ราคาและยอดรวมคำนวณจากราคาในฐานข้อมูล ไม่เชื่อราคาที่ส่งมาจากเบราว์เซอร์
--   - สลิปเก็บใน bucket ส่วนตัว เห็นได้เฉพาะเจ้าของออร์เดอร์ พนักงาน และแอดมิน
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) การตั้งค่าชำระเงินและจัดส่ง (แถวเดียว)
--    อ่านได้เฉพาะคนที่ล็อกอิน (เบอร์พร้อมเพย์ไม่เปิดให้คนทั่วไปดึงผ่าน API)
-- ---------------------------------------------------------------------
create table if not exists public.shop_settings (
  id smallint primary key default 1 check (id = 1),
  -- เบอร์มือถือ 10 หลัก / เลขบัตร 13 หลัก / e-Wallet 15 หลัก (ตัวเลขล้วน)
  promptpay_id text check (
    promptpay_id is null or promptpay_id ~ '^(0[0-9]{9}|[0-9]{13}|[0-9]{15})$'
  ),
  delivery_enabled boolean not null default true,
  delivery_fee integer not null default 0 check (delivery_fee between 0 and 1000),
  updated_at timestamptz not null default now()
);

insert into public.shop_settings (id) values (1) on conflict (id) do nothing;

drop trigger if exists set_updated_at on public.shop_settings;
create trigger set_updated_at before update on public.shop_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 2) ชนิดข้อมูลสถานะออร์เดอร์และวิธีรับสินค้า
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type public.order_status as enum (
      'pending_payment', -- รอชำระเงิน
      'paid',            -- แนบสลิปแล้ว รอร้านตรวจ
      'accepted',        -- ร้านรับออร์เดอร์แล้ว
      'preparing',       -- กำลังทำ
      'ready',           -- พร้อมรับที่ร้าน
      'delivering',      -- กำลังจัดส่ง
      'completed',       -- ลูกค้าได้รับแล้ว
      'rejected',        -- สลิปไม่ถูกต้อง
      'cancelled'        -- ยกเลิก
    );
  end if;
  if not exists (select 1 from pg_type where typname = 'fulfillment_type') then
    create type public.fulfillment_type as enum ('pickup', 'delivery');
  end if;
end
$$;

-- เลขออร์เดอร์ CF-0001, CF-0002, ...
create sequence if not exists public.order_no_seq;

-- ---------------------------------------------------------------------
-- 3) ออร์เดอร์
-- ---------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique
    default ('CF-' || lpad(nextval('public.order_no_seq')::text, 4, '0')),
  -- ถ้าลบบัญชีลูกค้า ออร์เดอร์ยังอยู่เป็นประวัติการขาย
  user_id uuid references auth.users (id) on delete set null,
  fulfillment public.fulfillment_type not null,
  customer_name text not null check (char_length(customer_name) between 1 and 100),
  phone text check (char_length(phone) <= 20),
  address text check (char_length(address) <= 500),
  note text check (char_length(note) <= 300),
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total > 0),
  status public.order_status not null default 'pending_payment',
  -- path ของสลิปใน bucket "slips": <user_id>/<order_id>/<ไฟล์>
  slip_path text check (char_length(slip_path) <= 300),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_delivery_details
    check (fulfillment = 'pickup' or (phone is not null and address is not null))
);

create index if not exists orders_user_created_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_created_idx on public.orders (status, created_at);

drop trigger if exists set_updated_at on public.orders;
create trigger set_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 4) รายการในออร์เดอร์ (เก็บชื่อและราคา ณ ตอนสั่ง เพราะแอดมินอาจแก้ราคาทีหลัง)
-- ---------------------------------------------------------------------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  item_type text not null check (item_type in ('menu', 'bean')),
  -- ไม่ผูก FK เพื่อให้ลบเมนู/เมล็ดได้โดยประวัติออร์เดอร์ไม่หาย
  item_id uuid,
  name_snapshot text not null,
  temperature text check (temperature in ('hot', 'iced', 'frappe')),
  sweetness smallint check (sweetness in (0, 25, 50, 75, 100)),
  unit_price integer not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 20),
  line_total integer not null check (line_total > 0)
);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------
-- 5) สิทธิ์และ RLS
-- ---------------------------------------------------------------------
grant select on public.shop_settings to authenticated;
grant insert, update on public.shop_settings to authenticated;
grant select on public.orders, public.order_items to authenticated;

alter table public.shop_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "shop_settings: signed-in can read" on public.shop_settings;
create policy "shop_settings: signed-in can read"
  on public.shop_settings for select to authenticated
  using (true);

drop policy if exists "shop_settings: admin can write" on public.shop_settings;
create policy "shop_settings: admin can write"
  on public.shop_settings for all to authenticated
  using ((select public.current_app_role()) = 'admin')
  with check ((select public.current_app_role()) = 'admin');

-- ลูกค้าเห็นเฉพาะออร์เดอร์ของตัวเอง พนักงาน/แอดมินเห็นทั้งหมด
drop policy if exists "orders: owner or staff can read" on public.orders;
create policy "orders: owner or staff can read"
  on public.orders for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.current_app_role()) in ('staff', 'admin')
  );

drop policy if exists "order_items: owner or staff can read" on public.order_items;
create policy "order_items: owner or staff can read"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          o.user_id = (select auth.uid())
          or (select public.current_app_role()) in ('staff', 'admin')
        )
    )
  );
-- ไม่มี policy insert/update/delete สำหรับลูกค้า: ทำผ่านฟังก์ชันด้านล่างเท่านั้น
-- (การเปลี่ยนสถานะโดยพนักงานจะเพิ่มใน Phase 5)

-- ---------------------------------------------------------------------
-- 6) ฟังก์ชันสร้างออร์เดอร์ (ทั้งหมดทำในรายการเดียว พังตรงไหนย้อนกลับทั้งหมด)
--    p_items: [{ "type": "menu", "id": "...", "temperature": "iced", "sweetness": 50, "quantity": 2 },
--              { "type": "bean", "id": "...", "quantity": 1 }]
--    error ที่โยนออกไป (แอปแปลงเป็นข้อความภาษาไทย):
--      NOT_AUTHENTICATED, INVALID_ITEMS, INVALID_CUSTOMER, DELIVERY_DETAILS_REQUIRED,
--      DELIVERY_DISABLED, PAYMENT_NOT_CONFIGURED,
--      ITEM_UNAVAILABLE (detail = ชื่อสินค้า), OUT_OF_STOCK (detail = ชื่อสินค้า)
-- ---------------------------------------------------------------------
create or replace function public.create_order(
  p_items jsonb,
  p_fulfillment public.fulfillment_type,
  p_customer_name text,
  p_phone text,
  p_address text,
  p_note text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_settings public.shop_settings;
  v_item jsonb;
  v_line jsonb;
  v_lines jsonb := '[]'::jsonb;
  v_menu public.menu_items;
  v_bean public.coffee_beans;
  v_type text;
  v_quantity integer;
  v_temperature text;
  v_sweetness integer;
  v_price integer;
  v_subtotal integer := 0;
  v_fee integer := 0;
  v_order_id uuid;
  v_name text := trim(coalesce(p_customer_name, ''));
  v_phone text := nullif(trim(coalesce(p_phone, '')), '');
  v_address text := nullif(trim(coalesce(p_address, '')), '');
  v_note text := nullif(trim(coalesce(p_note, '')), '');
begin
  if v_user is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'INVALID_ITEMS';
  end if;

  if char_length(v_name) not between 1 and 100
     or char_length(coalesce(v_phone, '')) > 20
     or char_length(coalesce(v_address, '')) > 500
     or char_length(coalesce(v_note, '')) > 300 then
    raise exception 'INVALID_CUSTOMER';
  end if;

  select * into v_settings from public.shop_settings where id = 1;
  if v_settings.promptpay_id is null then
    raise exception 'PAYMENT_NOT_CONFIGURED';
  end if;

  if p_fulfillment = 'delivery' then
    if not v_settings.delivery_enabled then
      raise exception 'DELIVERY_DISABLED';
    end if;
    if v_phone is null or v_address is null then
      raise exception 'DELIVERY_DETAILS_REQUIRED';
    end if;
    v_fee := v_settings.delivery_fee;
  end if;

  -- รอบที่ 1: ตรวจสินค้าและคิดราคาจากฐานข้อมูล
  for v_item in select * from jsonb_array_elements(p_items) loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'INVALID_ITEMS';
    end if;
    v_type := v_item ->> 'type';
    v_quantity := case
      when (v_item ->> 'quantity') ~ '^[0-9]{1,2}$' then (v_item ->> 'quantity')::integer
      else 0
    end;
    if v_quantity not between 1 and 20
       or coalesce(v_item ->> 'id', '') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
      raise exception 'INVALID_ITEMS';
    end if;

    if v_type = 'menu' then
      select * into v_menu from public.menu_items where id = (v_item ->> 'id')::uuid;
      if not found then
        raise exception 'ITEM_UNAVAILABLE' using detail = '';
      end if;
      if not v_menu.is_available then
        raise exception 'ITEM_UNAVAILABLE' using detail = v_menu.name;
      end if;
      v_temperature := v_item ->> 'temperature';
      v_price := case v_temperature
        when 'hot' then v_menu.price_hot
        when 'iced' then v_menu.price_iced
        when 'frappe' then v_menu.price_frappe
      end;
      if v_price is null then
        raise exception 'ITEM_UNAVAILABLE' using detail = v_menu.name;
      end if;
      if v_menu.sweetness_enabled then
        v_sweetness := case
          when (v_item ->> 'sweetness') in ('0', '25', '50', '75', '100')
            then (v_item ->> 'sweetness')::integer
          else 100
        end;
      else
        v_sweetness := null;
      end if;
      v_lines := v_lines || jsonb_build_array(jsonb_build_object(
        'type', 'menu', 'id', v_menu.id, 'name', v_menu.name,
        'temperature', v_temperature, 'sweetness', v_sweetness,
        'price', v_price, 'quantity', v_quantity
      ));

    elsif v_type = 'bean' then
      select * into v_bean from public.coffee_beans where id = (v_item ->> 'id')::uuid;
      if not found then
        raise exception 'ITEM_UNAVAILABLE' using detail = '';
      end if;
      if not v_bean.is_available then
        raise exception 'ITEM_UNAVAILABLE' using detail = v_bean.name;
      end if;
      v_price := v_bean.price;
      v_lines := v_lines || jsonb_build_array(jsonb_build_object(
        'type', 'bean', 'id', v_bean.id, 'name', v_bean.name,
        'temperature', null, 'sweetness', null,
        'price', v_price, 'quantity', v_quantity
      ));

    else
      raise exception 'INVALID_ITEMS';
    end if;

    v_subtotal := v_subtotal + v_price * v_quantity;
  end loop;

  -- สร้างออร์เดอร์
  insert into public.orders (
    user_id, fulfillment, customer_name, phone, address, note,
    subtotal, delivery_fee, total
  )
  values (
    v_user, p_fulfillment, v_name, v_phone,
    case when p_fulfillment = 'delivery' then v_address else null end,
    v_note, v_subtotal, v_fee, v_subtotal + v_fee
  )
  returning id into v_order_id;

  -- รอบที่ 2: บันทึกรายการ และตัดสต็อกเมล็ดกาแฟ
  for v_line in select * from jsonb_array_elements(v_lines) loop
    insert into public.order_items (
      order_id, item_type, item_id, name_snapshot, temperature, sweetness,
      unit_price, quantity, line_total
    )
    values (
      v_order_id,
      v_line ->> 'type',
      (v_line ->> 'id')::uuid,
      v_line ->> 'name',
      v_line ->> 'temperature',
      (v_line ->> 'sweetness')::smallint,
      (v_line ->> 'price')::integer,
      (v_line ->> 'quantity')::integer,
      (v_line ->> 'price')::integer * (v_line ->> 'quantity')::integer
    );

    if v_line ->> 'type' = 'bean' then
      -- ตัดเฉพาะเมื่อของพอ (ถ้าไม่พอ = error ทั้งออร์เดอร์ย้อนกลับ รวมถึงถุงที่ตัดไปก่อนหน้า)
      update public.coffee_beans
        set stock = stock - (v_line ->> 'quantity')::integer
        where id = (v_line ->> 'id')::uuid
          and stock >= (v_line ->> 'quantity')::integer;
      if not found then
        raise exception 'OUT_OF_STOCK' using detail = v_line ->> 'name';
      end if;
    end if;
  end loop;

  return v_order_id;
end;
$$;

revoke execute on function public.create_order(jsonb, public.fulfillment_type, text, text, text, text)
  from public, anon;
grant execute on function public.create_order(jsonb, public.fulfillment_type, text, text, text, text)
  to authenticated;

-- ---------------------------------------------------------------------
-- 7) แนบสลิป: เปลี่ยนสถานะเป็น "แนบสลิปแล้ว รอร้านตรวจ"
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
  if v_order.status <> 'pending_payment' then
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

  update public.orders
    set slip_path = p_slip_path, status = 'paid', paid_at = now()
    where id = p_order_id;
end;
$$;

revoke execute on function public.submit_payment_slip(uuid, text) from public, anon;
grant execute on function public.submit_payment_slip(uuid, text) to authenticated;

-- ---------------------------------------------------------------------
-- 8) ลูกค้ายกเลิกออร์เดอร์ที่ยังไม่แนบสลิป (คืนสต็อกเมล็ดกาแฟให้)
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
  if v_order.status <> 'pending_payment' then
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

revoke execute on function public.cancel_my_order(uuid) from public, anon;
grant execute on function public.cancel_my_order(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 9) ที่เก็บสลิป (bucket ส่วนตัว ไม่มีลิงก์สาธารณะ ต้องขอลิงก์ชั่วคราวเท่านั้น)
--    path: <user_id>/<order_id>/<ไฟล์>
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('slips', 'slips', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ลูกค้าอัปโหลดสลิปได้เฉพาะในโฟลเดอร์ของตัวเอง และเฉพาะออร์เดอร์ของตัวเองที่ยังรอชำระ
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
        and o.status = 'pending_payment'
    )
  );

-- เจ้าของสลิป พนักงาน และแอดมินเปิดดูได้
drop policy if exists "slips: owner or staff can view" on storage.objects;
create policy "slips: owner or staff can view"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'slips'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select public.current_app_role()) in ('staff', 'admin')
    )
  );
