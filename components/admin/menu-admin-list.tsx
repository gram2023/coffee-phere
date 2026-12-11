import Link from "next/link";
import { Plus } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AvailabilityBadge } from "@/components/admin/availability-badge";
import { AvailabilityToggle } from "@/components/admin/availability-toggle";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { FormMessage } from "@/components/auth/form-message";
import { ProductThumb } from "@/components/catalog/product-thumb";
import { Button } from "@/components/ui/button";
import { deleteMenuItem, setMenuAvailability } from "@/lib/admin/menu-actions";
import { getAdminMenuItems } from "@/lib/admin/queries";
import { menuPriceOptions } from "@/lib/catalog";
import { publicImageUrl } from "@/lib/storage";
import type { MenuItemRow } from "@/lib/supabase/database.types";

const BACK = { href: "/admin", label: "หลังร้าน" };

export async function MenuAdminList({ saved }: { saved?: string }) {
  let items: MenuItemRow[];
  try {
    items = await getAdminMenuItems();
  } catch (error) {
    console.error(error);
    return (
      <>
        <AdminPageHeader title="จัดการเมนู" back={BACK} />
        <div className="page-shell pb-16">
          <FormMessage tone="error">โหลดเมนูไม่สำเร็จ กรุณารีเฟรชหน้านี้อีกครั้ง</FormMessage>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="จัดการเมนู"
        description={`ทั้งหมด ${items.length} รายการ`}
        back={BACK}
        action={
          <Button asChild className="h-11 gap-2 px-5 text-base">
            <Link href="/admin/menu/new">
              <Plus className="size-5" aria-hidden="true" />
              เพิ่มเมนู
            </Link>
          </Button>
        }
      />
      <div className="page-shell space-y-4 pb-16">
        {saved ? (
          <FormMessage tone="success">
            บันทึก “{saved}” แล้ว หน้าเมนูของลูกค้าอัปเดตแล้ว
          </FormMessage>
        ) : null}
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed bg-card px-5 py-8 text-center text-muted-foreground">
            ยังไม่มีเมนู กด “เพิ่มเมนู” เพื่อเริ่ม
          </p>
        ) : (
          <ul className="divide-y rounded-2xl border bg-card">
            {items.map((item) => (
              <MenuAdminRow key={item.id} item={item} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function MenuAdminRow({ item }: { item: MenuItemRow }) {
  const options = menuPriceOptions(item);
  return (
    <li className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 gap-4">
        <ProductThumb src={publicImageUrl("menu", item.image_path)} kind="drink" />
        <div className="min-w-0 space-y-1">
          <p className="font-semibold leading-snug">{item.name}</p>
          <p className="text-sm text-muted-foreground">หมวด {item.category}</p>
          <p className="flex flex-wrap gap-x-3 text-sm tabular-nums">
            {options.map((option) => (
              <span key={option.temperature}>
                {option.label} {option.price} บาท
              </span>
            ))}
          </p>
          <AvailabilityBadge available={item.is_available} />
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-2 sm:justify-end">
        <Button asChild variant="outline" className="h-11 px-4">
          <Link href={`/admin/menu/${item.id}`}>แก้ไข</Link>
        </Button>
        <AvailabilityToggle id={item.id} available={item.is_available} action={setMenuAvailability} />
        <DeleteDialog id={item.id} name={item.name} action={deleteMenuItem} />
      </div>
    </li>
  );
}
