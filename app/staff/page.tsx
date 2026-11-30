import type { Metadata } from "next";

import { FormMessage } from "@/components/auth/form-message";
import { ProtectedPage } from "@/components/auth/protected-page";
import { StaffBoard } from "@/components/staff/staff-board";
import { getStaffOrders, type StaffOrder } from "@/lib/orders/staff-queries";

export const metadata: Metadata = { title: "จอออร์เดอร์พนักงาน" };

export default function StaffPage() {
  return (
    <ProtectedPage returnTo="/staff" roles={["staff", "admin"]}>
      {() => <StaffContent />}
    </ProtectedPage>
  );
}

async function StaffContent() {
  let orders: StaffOrder[] | null = null;
  try {
    orders = await getStaffOrders();
  } catch (error) {
    console.error(error);
  }

  if (!orders) {
    return (
      <div className="page-shell max-w-2xl pt-10 pb-16">
        <FormMessage tone="error">
          โหลดออร์เดอร์ไม่สำเร็จ กรุณารีเฟรชหน้านี้อีกครั้ง ถ้ายังไม่ได้ ให้ตรวจว่ารันไฟล์
          supabase/migrations/0003 และ 0004 แล้ว
        </FormMessage>
      </div>
    );
  }
  return <StaffBoard orders={orders} />;
}
