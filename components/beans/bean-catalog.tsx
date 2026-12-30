import { BeanProductCard } from "@/components/beans/bean-product-card";
import { CatalogHeader, CatalogMessage } from "@/components/catalog/catalog-states";
import { getCoffeeBeans } from "@/lib/data/catalog";
import type { CoffeeBeanRow } from "@/lib/supabase/database.types";

const HEADER = {
  title: "เมล็ดกาแฟคั่ว",
  description: "คั่วในร้านทุกสัปดาห์ ราคาต่อถุง เลือกระดับการคั่วให้เข้ากับวิธีชงของคุณ",
};

export async function BeanCatalog() {
  let beans: CoffeeBeanRow[];
  try {
    beans = await getCoffeeBeans();
  } catch (error) {
    console.error(error);
    return (
      <>
        <CatalogHeader {...HEADER} />
        <CatalogMessage tone="error" title="โหลดรายการเมล็ดกาแฟไม่สำเร็จ">
          ตรวจการเชื่อมต่ออินเทอร์เน็ต แล้วรีเฟรชหน้านี้อีกครั้ง
        </CatalogMessage>
      </>
    );
  }

  return (
    <>
      <CatalogHeader {...HEADER} />
      {beans.length === 0 ? (
        <CatalogMessage title="ยังไม่มีเมล็ดกาแฟ">
          แอดมินเพิ่มเมล็ดกาแฟได้ที่หน้าหลังร้าน แล้วรายการจะขึ้นที่นี่
        </CatalogMessage>
      ) : (
        <div className="page-shell pt-2 pb-16">
          {/* ให้หัวข้อเรียงระดับ h1 → h2 → h3 (ชื่อเมล็ดในการ์ดเป็น h3) */}
          <h2 className="sr-only">เมล็ดกาแฟทั้งหมด</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {beans.map((bean) => (
              <BeanProductCard key={bean.id} bean={bean} />
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
