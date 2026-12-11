import Link from "next/link";
import { Plus } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AvailabilityBadge } from "@/components/admin/availability-badge";
import { AvailabilityToggle } from "@/components/admin/availability-toggle";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { FormMessage } from "@/components/auth/form-message";
import { ProductThumb } from "@/components/catalog/product-thumb";
import { Button } from "@/components/ui/button";
import { deleteCoffeeBean, setBeanAvailability } from "@/lib/admin/bean-actions";
import { getAdminBeans } from "@/lib/admin/queries";
import { BEAN_TYPE_LABELS, formatBaht, LOW_STOCK_THRESHOLD, ROAST_LABELS } from "@/lib/catalog";
import { publicImageUrl } from "@/lib/storage";
import type { CoffeeBeanRow } from "@/lib/supabase/database.types";

const BACK = { href: "/admin", label: "หลังร้าน" };

export async function BeanAdminList({ saved }: { saved?: string }) {
  let beans: CoffeeBeanRow[];
  try {
    beans = await getAdminBeans();
  } catch (error) {
    console.error(error);
    return (
      <>
        <AdminPageHeader title="จัดการเมล็ดกาแฟ" back={BACK} />
        <div className="page-shell pb-16">
          <FormMessage tone="error">โหลดเมล็ดกาแฟไม่สำเร็จ กรุณารีเฟรชหน้านี้อีกครั้ง</FormMessage>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="จัดการเมล็ดกาแฟ"
        description={`ทั้งหมด ${beans.length} รายการ`}
        back={BACK}
        action={
          <Button asChild className="h-11 gap-2 px-5 text-base">
            <Link href="/admin/beans/new">
              <Plus className="size-5" aria-hidden="true" />
              เพิ่มเมล็ดกาแฟ
            </Link>
          </Button>
        }
      />
      <div className="page-shell space-y-4 pb-16">
        {saved ? (
          <FormMessage tone="success">
            บันทึก “{saved}” แล้ว หน้าเมล็ดกาแฟของลูกค้าอัปเดตแล้ว
          </FormMessage>
        ) : null}
        {beans.length === 0 ? (
          <p className="rounded-2xl border border-dashed bg-card px-5 py-8 text-center text-muted-foreground">
            ยังไม่มีเมล็ดกาแฟ กด “เพิ่มเมล็ดกาแฟ” เพื่อเริ่ม
          </p>
        ) : (
          <ul className="divide-y rounded-2xl border bg-card">
            {beans.map((bean) => (
              <BeanAdminRow key={bean.id} bean={bean} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function BeanAdminRow({ bean }: { bean: CoffeeBeanRow }) {
  const stockLabel =
    bean.stock === 0
      ? "สต็อกหมด"
      : bean.stock <= LOW_STOCK_THRESHOLD
        ? `เหลือ ${bean.stock} ถุง (ใกล้หมด)`
        : `เหลือ ${bean.stock} ถุง`;

  return (
    <li className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 gap-4">
        <ProductThumb src={publicImageUrl("beans", bean.image_path)} kind="bean" />
        <div className="min-w-0 space-y-1">
          <p className="font-semibold leading-snug">{bean.name}</p>
          <p className="text-sm text-muted-foreground">
            {BEAN_TYPE_LABELS[bean.bean_type]} {ROAST_LABELS[bean.roast_level]} ถุงละ{" "}
            {bean.pack_size_g.toLocaleString("th-TH")} กรัม
          </p>
          <p className="flex flex-wrap gap-x-3 text-sm tabular-nums">
            <span>{formatBaht(bean.price)}</span>
            <span className={bean.stock <= LOW_STOCK_THRESHOLD ? "font-medium" : undefined}>
              {stockLabel}
            </span>
          </p>
          <AvailabilityBadge available={bean.is_available} />
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-2 sm:justify-end">
        <Button asChild variant="outline" className="h-11 px-4">
          <Link href={`/admin/beans/${bean.id}`}>แก้ไข</Link>
        </Button>
        <AvailabilityToggle id={bean.id} available={bean.is_available} action={setBeanAvailability} />
        <DeleteDialog id={bean.id} name={bean.name} action={deleteCoffeeBean} />
      </div>
    </li>
  );
}
