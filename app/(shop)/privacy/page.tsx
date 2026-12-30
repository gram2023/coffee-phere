import type { Metadata } from "next";
import type { ReactNode } from "react";

import { getShopInfo } from "@/lib/data/shop";

export const metadata: Metadata = { title: "นโยบายความเป็นส่วนตัว" };

/** วันที่ปรับปรุงนโยบายล่าสุด (แก้เมื่อเนื้อหาเปลี่ยน) */
const UPDATED_ON = "12 ธันวาคม 2569";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-heading text-2xl font-extrabold">{title}</h2>
      <div className="space-y-2 leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

/** นโยบายความเป็นส่วนตัว เนื้อหาตรงกับที่ระบบเก็บและใช้จริง (ลิงก์นี้ใช้ในหน้ายินยอมของ Google ด้วย) */
export default async function PrivacyPage() {
  const shop = await getShopInfo();
  const contacts = [
    shop.phone ? `โทร ${shop.phone}` : null,
    shop.lineId ? `LINE ${shop.lineId}` : null,
    shop.address ? `ที่ร้าน ${shop.address}` : null,
  ].filter(Boolean);

  return (
    <article className="page-shell max-w-3xl space-y-10 pt-10 pb-16 md:pt-14">
      <header className="space-y-2">
        <h1 className="font-heading text-[clamp(2rem,9vw,4.5rem)] font-extrabold leading-[1.2]">นโยบายความเป็นส่วนตัว</h1>
        <p className="text-sm text-muted-foreground">ปรับปรุงล่าสุด {UPDATED_ON}</p>
        <p className="leading-relaxed text-muted-foreground">
          {shop.name} (“ร้าน”) ให้บริการสั่งเครื่องดื่มและเมล็ดกาแฟผ่านเว็บไซต์นี้ หน้านี้อธิบายว่าร้านเก็บข้อมูลอะไร
          ใช้ทำอะไร ใครเห็นได้บ้าง และคุณมีสิทธิ์อะไร
        </p>
      </header>

      <Section title="1. ข้อมูลที่ร้านเก็บ">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-foreground">ข้อมูลบัญชี:</strong> อีเมลและชื่อ ถ้าเข้าสู่ระบบด้วย Google
            ร้านได้รับจาก Google เฉพาะชื่อและอีเมล รหัสผ่านถูกเก็บแบบเข้ารหัสโดยระบบสมาชิก ร้านมองไม่เห็นรหัสผ่านของคุณ
          </li>
          <li>
            <strong className="text-foreground">ข้อมูลการสั่งซื้อ:</strong> ชื่อผู้รับ เบอร์โทร ที่อยู่จัดส่ง
            (เฉพาะเมื่อเลือกให้ส่ง) หมายเหตุ รายการสินค้า ยอดเงิน และสถานะออร์เดอร์
          </li>
          <li>
            <strong className="text-foreground">เบอร์โทรและที่อยู่ในบัญชี:</strong> เก็บเมื่อคุณเลือกให้จำไว้ตอนสั่งซื้อ
            เพื่อกรอกให้อัตโนมัติครั้งหน้า
          </li>
          <li>
            <strong className="text-foreground">รูปสลิปการโอนเงิน</strong> ที่คุณแนบเพื่อยืนยันการชำระเงิน
          </li>
          <li>
            <strong className="text-foreground">คะแนนและความคิดเห็น</strong> ที่คุณให้หลังได้รับสินค้า
          </li>
          <li>
            <strong className="text-foreground">ข้อมูลในเบราว์เซอร์ของคุณ:</strong> ตะกร้าสินค้าเก็บไว้ในเครื่องของคุณเอง
            และคุกกี้ที่จำเป็นต่อการเข้าสู่ระบบ ร้านไม่ใช้คุกกี้โฆษณาหรือเครื่องมือติดตามพฤติกรรม
          </li>
        </ul>
      </Section>

      <Section title="2. ร้านใช้ข้อมูลเพื่ออะไร">
        <ul className="list-disc space-y-2 pl-5">
          <li>ทำและส่งมอบออร์เดอร์ ตรวจสลิปการชำระเงิน และติดต่อคุณเรื่องออร์เดอร์</li>
          <li>
            แจ้งสถานะออร์เดอร์บนหน้าเว็บ การแจ้งเตือนของเบราว์เซอร์จะทำงานเฉพาะเมื่อคุณกดอนุญาต
          </li>
          <li>ปรับปรุงบริการจากคะแนนและความคิดเห็น</li>
          <li>ร้านไม่ขาย และไม่ให้ข้อมูลของคุณแก่ผู้อื่นเพื่อการตลาด</li>
        </ul>
      </Section>

      <Section title="3. ใครเห็นข้อมูลของคุณ">
        <ul className="list-disc space-y-2 pl-5">
          <li>คุณเห็นข้อมูลบัญชีและออร์เดอร์ของตัวเอง</li>
          <li>พนักงานและแอดมินของร้านเห็นข้อมูลออร์เดอร์และสลิป เพื่อทำออร์เดอร์และตรวจการชำระเงิน</li>
          <li>รูปสลิปเก็บแบบส่วนตัว เปิดดูได้เฉพาะเจ้าของออร์เดอร์และพนักงานของร้าน</li>
          <li>
            ผู้ให้บริการที่ร้านใช้ ซึ่งประมวลผลข้อมูลเท่าที่จำเป็นต่อการให้บริการ: Supabase (ฐานข้อมูล ระบบสมาชิก
            และที่เก็บรูป) Vercel (ระบบเปิดเว็บไซต์) และ Google (เฉพาะเมื่อคุณเลือกเข้าสู่ระบบด้วย Google)
          </li>
        </ul>
      </Section>

      <Section title="4. ร้านเก็บข้อมูลนานแค่ไหน">
        <ul className="list-disc space-y-2 pl-5">
          <li>ข้อมูลบัญชีเก็บไว้ตลอดที่บัญชียังใช้งาน</li>
          <li>
            ประวัติออร์เดอร์ สลิป และคะแนนเก็บไว้เป็นหลักฐานการขายของร้าน การกด “ลบ”
            ออร์เดอร์ที่ยกเลิกแล้วในหน้า “ออร์เดอร์ของฉัน” เป็นการซ่อนจากรายการของคุณ ร้านยังเก็บประวัติไว้
          </li>
        </ul>
      </Section>

      <Section title="5. สิทธิ์ของคุณ">
        <p>
          คุณขอดู ขอแก้ไข หรือขอให้ลบข้อมูลส่วนตัวและบัญชีของคุณได้ โดยติดต่อร้านตามช่องทางในข้อ 6
          ข้อมูลบางส่วน เช่น หลักฐานการขาย อาจต้องเก็บไว้ต่อเท่าที่กฎหมายกำหนด
        </p>
      </Section>

      <Section title="6. ติดต่อร้าน">
        {contacts.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5">
            {contacts.map((contact) => (
              <li key={contact}>{contact}</li>
            ))}
          </ul>
        ) : (
          <p>ติดต่อร้านได้โดยตรงที่หน้าร้าน</p>
        )}
      </Section>

      <Section title="7. การเปลี่ยนแปลงนโยบาย">
        <p>ร้านอาจปรับปรุงนโยบายนี้ และจะแสดงวันที่ปรับปรุงล่าสุดไว้ด้านบนของหน้านี้</p>
      </Section>
    </article>
  );
}
