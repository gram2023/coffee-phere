import type { Metadata } from "next";
import Link from "next/link";
import { ReceiptText } from "lucide-react";

import { FormMessage } from "@/components/auth/form-message";
import { ProtectedPage } from "@/components/auth/protected-page";
import { CatalogHeader } from "@/components/catalog/catalog-states";
import { MyOrderList } from "@/components/orders/my-order-list";
import { Button } from "@/components/ui/button";
import { getMyOrders, type MyOrderListItem } from "@/lib/orders/queries";

export const metadata: Metadata = { title: "ออร์เดอร์ของฉัน" };

/** ออร์เดอร์ที่จบแล้ว ไปอยู่ส่วน "ประวัติ" */
const FINISHED = new Set(["completed", "cancelled"]);

export default function OrdersPage() {
  return (
    <ProtectedPage returnTo="/orders">
      {() => (
        <>
          <CatalogHeader
            title="ออร์เดอร์ของฉัน"
            description="แตะออร์เดอร์เพื่อดูรายละเอียด ติดตามสถานะ หรือชำระเงินที่ค้างอยู่"
          />
          <OrdersContent />
        </>
      )}
    </ProtectedPage>
  );
}

async function OrdersContent() {
  let orders: MyOrderListItem[] | null = null;
  try {
    orders = await getMyOrders();
  } catch (error) {
    console.error(error);
  }

  if (!orders) {
    return (
      <div className="page-shell max-w-2xl pb-16">
        <FormMessage tone="error">โหลดออร์เดอร์ไม่สำเร็จ กรุณารีเฟรชหน้านี้อีกครั้ง</FormMessage>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="page-shell max-w-2xl pb-16">
        <div className="rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
          <ReceiptText className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
          <p className="mt-4 font-heading text-2xl font-extrabold">ยังไม่มีออร์เดอร์</p>
          <p className="mt-1 text-muted-foreground">สั่งเครื่องดื่มหรือเมล็ดกาแฟ แล้วติดตามสถานะได้ที่หน้านี้</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild className="h-11 px-6 text-base">
              <Link href="/menu">ดูเมนูเครื่องดื่ม</Link>
            </Button>
            <Button asChild variant="outline" className="h-11 px-6 text-base">
              <Link href="/beans">เลือกเมล็ดกาแฟ</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const active = orders.filter((order) => !FINISHED.has(order.status));
  const finished = orders.filter((order) => FINISHED.has(order.status));

  return (
    <div className="page-shell max-w-2xl space-y-10 pb-16">
      {active.length > 0 ? (
        <section aria-labelledby="orders-active-title" className="space-y-3">
          <h2 id="orders-active-title" className="font-heading text-2xl font-extrabold">
            ยังไม่เสร็จ ({active.length})
          </h2>
          <MyOrderList orders={active} />
        </section>
      ) : null}
      {finished.length > 0 ? (
        <section aria-labelledby="orders-finished-title" className="space-y-3">
          <h2 id="orders-finished-title" className="font-heading text-2xl font-extrabold">
            ประวัติการสั่งซื้อ
          </h2>
          <MyOrderList orders={finished} />
        </section>
      ) : null}
    </div>
  );
}
