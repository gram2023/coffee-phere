# คู่มือตั้งค่า Supabase และระบบสมาชิก

ภาพรวมการติดตั้งและการ deploy อยู่ใน [README](../README.md) ไฟล์นี้คือรายละเอียดฝั่ง Supabase และ Google

ทำตามทีละขั้น ใช้เวลาประมาณ 20–30 นาที
ชื่อเมนูใน Dashboard ของ Supabase และ Google อาจต่างจากในคู่มือเล็กน้อยตามเวอร์ชัน

---

## 1. สร้างโปรเจกต์ Supabase

1. เข้า [supabase.com](https://supabase.com) → **New project**
2. ตั้งชื่อ เช่น `coffeemade` และตั้ง **Database Password** (จดเก็บไว้)
3. Region เลือก **Southeast Asia (Singapore)** เพราะใกล้ไทย เว็บจะเร็วกว่า
4. รอประมาณ 1–2 นาทีให้สร้างเสร็จ

## 2. ใส่ค่าเชื่อมต่อในไฟล์ `.env.local`

1. ใน Supabase กดปุ่ม **Connect** ด้านบน หรือเข้า **Project Settings → API Keys**
2. คัดลอก 2 ค่า:
   - **Project URL** หน้าตาประมาณ `https://abcdefgh.supabase.co`
   - **Publishable key** ขึ้นต้นด้วย `sb_publishable_...`
     (ถ้าโปรเจกต์มีแค่ **anon key** แบบเก่า ใช้ตัวนั้นแทนได้)
3. สร้างไฟล์ชื่อ `.env.local` ในโฟลเดอร์ `coffeemade` (ระดับเดียวกับ `package.json`) แล้วใส่:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

4. ปิด `npm run dev` แล้วเปิดใหม่ (Next.js อ่านไฟล์ `.env.local` ตอนเริ่มเท่านั้น)

> ⚠️ **ห้าม** ใส่ **secret key** หรือ **service_role key** ในไฟล์นี้หรือในโค้ด
> ตัวแปรที่ขึ้นต้นด้วย `NEXT_PUBLIC_` จะถูกส่งไปถึงเบราว์เซอร์ของทุกคน
> ไฟล์ `.env.local` ถูกตั้งไว้ไม่ให้ขึ้น git อยู่แล้ว

## 3. สร้างตารางด้วย SQL

1. Supabase → **SQL Editor** → **New query**
2. เปิดไฟล์ใน `supabase/migrations/` **ทีละไฟล์ตามลำดับเลข** (0001 → 0002 → 0003 → 0004 → 0005 → 0006 → 0007) คัดลอก **ทั้งไฟล์** ไปวาง แล้วกด **Run**
3. ทุกไฟล์ต้องขึ้นว่า `Success. No rows returned` (รันซ้ำได้ ถ้าไฟล์ไหน error ให้แก้แล้วรันไฟล์นั้นใหม่)
4. ตรวจที่ **Table Editor** ต้องเห็น 10 ตาราง ทุกตารางมีป้าย **RLS enabled**:
   `profiles` `menu_items` `coffee_beans` `shop_info` `shop_reviews` `gallery_images` `shop_settings` `orders` `order_items` `ratings`

แต่ละไฟล์สร้างอะไร ดูตารางใน [README](../README.md#ติดตั้งบนเครื่อง) ส่วนไฟล์แรก (`0001_profiles_and_roles.sql`) ทำ 4 อย่าง:
- สร้างตาราง `profiles` เก็บชื่อ เบอร์ ที่อยู่ และสิทธิ์ (`customer` / `staff` / `admin`)
- สร้าง profile ให้อัตโนมัติทุกครั้งที่มีคนสมัคร
- รับสมัครเฉพาะอีเมล `@gmail.com` (กันที่ฐานข้อมูล จึงข้ามผ่านหน้าเว็บไม่ได้)
- เปิด RLS: ลูกค้าเห็นและแก้ได้เฉพาะข้อมูลตัวเอง เปลี่ยนสิทธิ์ตัวเองไม่ได้ พนักงานและแอดมินเห็นข้อมูลลูกค้าได้ และแอดมินเท่านั้นที่เปลี่ยนสิทธิ์ผู้ใช้ได้

### ข้อมูลตัวอย่าง (ไม่บังคับ)

หลังรัน migrations ครบ 7 ไฟล์แล้ว ให้รัน `supabase/seed.sql` แบบเดียวกัน จะได้เมนู 8 รายการ เมล็ดกาแฟ 4 รายการ และรีวิว "ลูกค้าตัวอย่าง" 3 รายการ
- รันซ้ำได้ ไฟล์จะใส่ข้อมูลเฉพาะตอนที่ตารางยังว่าง
- ไม่มีที่อยู่ เบอร์โทร LINE เวลาเปิดร้าน และเบอร์พร้อมเพย์ ต้องกรอกของจริงที่หน้าแอดมิน
- ลบรีวิวตัวอย่างก่อนเปิดร้านจริง

## 4. ตั้งค่า Authentication

### 4.1 URL ที่อนุญาต
**Authentication → URL Configuration**
- **Site URL**: `http://localhost:3000`
- **Redirect URLs** → Add URL: `http://localhost:3000/auth/callback`
- **ทดสอบบนมือถือผ่าน IP ของคอม (เช่น `http://192.168.1.103:3000`):** ดูหน้าเว็บและล็อกอินด้วยอีเมล/รหัสผ่านได้
  แต่**ล็อกอินด้วย Google ไม่ได้** เพราะ Supabase ไม่ยอมรับ Redirect URL ที่เป็น IP (ทดสอบแล้ว แม้ใส่ `http://192.168.1.103:3000/**`)
  จึงพากลับไป Site URL (`localhost`) ซึ่งมือถือเปิดไม่ได้ ให้ทดสอบ Google บนคอม ปัญหานี้หายเองเมื่อ deploy ขึ้น Vercel
  (ถ้าจำเป็นต้องทดสอบ Google บนมือถือจริง ๆ ให้เปลี่ยน Site URL เป็น IP ของคอม แล้วเปิดเว็บที่ IP นั้นทั้งบนคอมและมือถือ)
- ตอน deploy ขึ้น Vercel ให้เพิ่ม `https://ชื่อเว็บ.vercel.app/auth/callback` และเปลี่ยน Site URL เป็นลิงก์ Vercel
  ไม่งั้นล็อกอินบนเว็บจริงจะเด้งกลับไป localhost (ขั้นตอนเต็มอยู่ใน [README หัวข้อ Deploy](../README.md#deploy-ขึ้น-vercel))

### 4.2 สมัครด้วยอีเมล
**Authentication → Sign In / Providers → Email**
- เปิด **Enable Email provider**
- เปิด **Confirm email** (ลูกค้าต้องกดลิงก์ยืนยันก่อนเข้าใช้)
- ตั้ง **Minimum password length** เป็น `8` ให้ตรงกับหน้าเว็บ

> อีเมลของ Supabase แบบฟรีส่งได้ไม่กี่ฉบับต่อชั่วโมง ระหว่างทดสอบให้ใช้ปุ่ม Google เป็นหลัก
> ถ้าจะใช้กับร้านจริง ควรต่อ SMTP ของตัวเอง (Authentication → Emails → SMTP Settings)

### 4.3 (ทำทีหลังได้) แก้ลิงก์ในอีเมลให้เปิดจากมือถือได้แน่นอน
ลิงก์แบบปกติต้องเปิดในเบราว์เซอร์เดียวกับที่ใช้สมัคร แต่ลูกค้ามักกดลิงก์ในแอป Gmail ซึ่งจะเปิดในเบราว์เซอร์อื่น ทำให้ระบบขึ้นว่า "ลิงก์ไม่ถูกต้องหรือหมดอายุ"
(อีเมลยังยืนยันสำเร็จ แค่ลูกค้าต้องไปเข้าสู่ระบบเอง)

> ⚠️ ถ้ายังใช้ระบบส่งอีเมลของ Supabase เอง (แบบฟรี) จะแก้เทมเพลตไม่ได้
> หน้าจอจะขึ้นว่า *"Set up custom SMTP to edit templates"*
> ต้องตั้ง SMTP ของตัวเองก่อน (ดูข้อ 4.2) จึง**ข้ามข้อนี้ไปก่อนได้**
> ระหว่างทดสอบ ให้กดลิงก์ยืนยันในเบราว์เซอร์เดียวกับที่ใช้สมัคร

เมื่อตั้ง SMTP แล้ว แก้ได้ที่ **Authentication → Emails → Templates**
- **Confirm signup**: เปลี่ยนลิงก์ในเทมเพลตเป็น
  ```
  {{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email&next=/
  ```
- **Reset Password**: เปลี่ยนลิงก์เป็น
  ```
  {{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password
  ```

## 5. เปิดเข้าสู่ระบบด้วย Google

1. ใน Supabase เปิด **Authentication → Sign In / Providers → Google** แล้วคัดลอก **Callback URL**
   (หน้าตาประมาณ `https://abcdefgh.supabase.co/auth/v1/callback`)
2. เข้า [console.cloud.google.com](https://console.cloud.google.com) → สร้างโปรเจกต์ใหม่
3. **APIs & Services → OAuth consent screen** (หรือ **Google Auth Platform**)
   - User type: **External**
   - App name: `Coffee Made Phere` และอีเมลติดต่อเป็น Gmail ของคุณ
   - ระหว่างทดสอบ (สถานะ Testing) ให้เพิ่ม Gmail ที่จะใช้ทดสอบไว้ใน **Test users**
4. **Credentials / Clients → Create OAuth client ID**
   - Application type: **Web application**
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: วาง **Callback URL** จากข้อ 1
5. คัดลอก **Client ID** และ **Client Secret** กลับไปวางในหน้า Google provider ของ Supabase → เปิด **Enable** → **Save**

> บัญชี Google ที่ไม่ใช่ `@gmail.com` (เช่น อีเมลบริษัท) จะเข้าไม่ได้ และหน้าเว็บจะแจ้งว่า "ร้านรับเฉพาะบัญชี @gmail.com"

## 6. ตั้งแอดมินคนแรก

1. เปิด `http://localhost:3000/register` แล้วสมัครด้วย Gmail ของคุณ (หรือกดปุ่ม Google)
2. Supabase → SQL Editor → รัน (เปลี่ยนอีเมลเป็นของคุณ):
   ```sql
   update public.profiles set role = 'admin' where email = 'yourname@gmail.com';
   ```
3. ออกจากระบบแล้วเข้าใหม่ จะถูกพาไปหน้าหลังร้าน (`/admin`) เอง หรือกดเมนู ☰ แล้วเลือก **หลังร้าน**

คนต่อไปไม่ต้องใช้ SQL: แอดมินตั้งพนักงานหรือแอดมินเพิ่มได้ที่หน้า `/admin/users` (ให้คนนั้นสมัครสมาชิกก่อน)

## 7. รายการทดสอบ

- [ ] ยังไม่ล็อกอิน → เปิด `/menu` → ถูกพาไปหน้าเข้าสู่ระบบ และหลังล็อกอินกลับมาที่ `/menu`
- [ ] สมัครด้วยอีเมลที่ไม่ใช่ Gmail → ขึ้นข้อความ "ใช้ได้เฉพาะอีเมล @gmail.com"
- [ ] สมัครด้วย Gmail → ได้อีเมลยืนยัน → กดลิงก์ → เข้าระบบได้ และ Table Editor มีแถวใน `profiles`
- [ ] เข้าสู่ระบบด้วย Google → แถบเมนูแสดงชื่อ
- [ ] ลูกค้าเปิด `/staff` หรือ `/admin` → ไปหน้า "ไม่มีสิทธิ์เข้าหน้านี้"
- [ ] แอดมินเปิด `/admin` และ `/staff` ได้ / พนักงานเปิด `/staff` ได้ แต่ `/admin` ไม่ได้
- [ ] เข้าสู่ระบบด้วยบัญชีแอดมิน → ไปหน้า `/admin` เอง / บัญชีพนักงาน → ไปหน้า `/staff` เอง
- [ ] ลืมรหัสผ่าน → ได้อีเมล → ตั้งรหัสใหม่ → ใช้รหัสใหม่เข้าสู่ระบบได้
- [ ] ออกจากระบบ → แถบเมนูกลับเป็นปุ่ม "เข้าสู่ระบบ"

## ปัญหาที่พบบ่อย

| อาการ | สาเหตุและวิธีแก้ |
| --- | --- |
| หน้าเข้าสู่ระบบขึ้นว่า "ยังไม่ได้เชื่อม Supabase" | ยังไม่มี `.env.local` หรือพิมพ์ชื่อตัวแปรผิด แก้แล้วเปิด `npm run dev` ใหม่ |
| กดลิงก์ในอีเมลแล้วขึ้นว่า "ลิงก์ไม่ถูกต้องหรือหมดอายุ" | เปิดลิงก์คนละเบราว์เซอร์ ทำตามข้อ 4.3 หรือให้ลูกค้าเข้าสู่ระบบเอง (อีเมลยืนยันแล้ว) |
| กด Google แล้วขึ้น `redirect_uri_mismatch` | Redirect URI ใน Google Cloud ไม่ตรงกับ Callback URL ของ Supabase (ข้อ 5.4) |
| ล็อกอินแล้วแต่เข้า `/admin` ไม่ได้ | ยังไม่ได้รัน SQL ข้อ 6 หรือพิมพ์อีเมลผิด ตรวจใน Table Editor → `profiles` |
| ลูกค้ากดสั่งแล้วขึ้นว่า "ร้านยังไม่เปิดรับชำระเงินออนไลน์" | ยังไม่ได้ตั้งเบอร์พร้อมเพย์ แอดมินตั้งที่ `/admin/home/payment` |
| สร้างผู้ใช้จากปุ่ม Add user ใน Dashboard ไม่ได้ | ระบบรับเฉพาะ `@gmail.com` ตามข้อ 3 ใช้อีเมล Gmail แทน |
