import Link from "next/link";

import { RatingColumns } from "@/components/admin/dashboard/rating-columns";
import { StatusBars } from "@/components/admin/dashboard/status-bars";
import { FormMessage } from "@/components/auth/form-message";
import { getDashboardData, type DashboardData } from "@/lib/admin/dashboard";

/**
 * สรุปของแอดมิน: ยอดขายวันนี้เป็นตัวเลขหลักของหน้า (ตัวใหญ่ที่สุดตัวเดียว)
 * ตามด้วยคะแนนเฉลี่ย ออร์เดอร์ตามสถานะ และคะแนนรายวัน
 */
export async function AdminDashboard() {
  let data: DashboardData | null = null;
  try {
    data = await getDashboardData();
  } catch (error) {
    console.error(error);
  }

  if (!data) {
    return (
      <FormMessage tone="error">
        โหลดตัวเลขสรุปไม่สำเร็จ กรุณารีเฟรชหน้านี้ ถ้ายังไม่ได้ ให้ตรวจว่ารันไฟล์
        supabase/migrations/0005_ratings.sql แล้ว
      </FormMessage>
    );
  }

  return (
    <section aria-labelledby="dashboard-title" className="space-y-4">
      <h2 id="dashboard-title" className="font-heading text-xl font-semibold">
        สรุป{data.todayLabel}
      </h2>

      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">ยอดขายวันนี้</p>
          <p className="mt-1 text-5xl font-semibold leading-tight sm:text-6xl">
            {data.sales.toLocaleString("th-TH")}
            <span className="ml-2 text-xl font-medium text-muted-foreground">บาท</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {data.salesOrders > 0
              ? `จาก ${data.salesOrders} ออร์เดอร์ที่ยืนยันสลิปแล้ว (วันนี้สั่งทั้งหมด ${data.totalOrders} ออร์เดอร์)`
              : data.totalOrders > 0
                ? `ยังไม่มีออร์เดอร์ที่ยืนยันสลิป (วันนี้สั่งทั้งหมด ${data.totalOrders} ออร์เดอร์)`
                : "วันนี้ยังไม่มีออร์เดอร์"}
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">คะแนนเฉลี่ย 7 วันล่าสุด</p>
          <p className="mt-1 text-4xl font-semibold leading-tight">
            {data.ratingAverage ?? "–"}
            <span className="ml-1 text-lg font-medium text-muted-foreground">/10</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {data.ratingCount > 0 ? `จาก ${data.ratingCount} คะแนน` : "ยังไม่มีลูกค้าให้คะแนนในช่วงนี้"}
          </p>
          <Link
            href="/admin/ratings"
            className="mt-3 inline-block rounded-sm text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            อ่านคะแนนและความคิดเห็นทั้งหมด
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <h3 className="font-semibold">ออร์เดอร์วันนี้ตามสถานะ</h3>
          <p className="mb-4 text-sm text-muted-foreground">ทั้งหมด {data.totalOrders} ออร์เดอร์</p>
          {data.totalOrders > 0 ? (
            <StatusBars counts={data.statusCounts} total={data.totalOrders} />
          ) : (
            <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
              ออร์เดอร์ของวันนี้จะขึ้นที่นี่ เมื่อมีลูกค้าสั่ง
            </p>
          )}
        </div>

        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <h3 className="font-semibold">คะแนนเฉลี่ยรายวัน</h3>
          <p className="mb-8 text-sm text-muted-foreground">7 วันล่าสุด คะแนนเต็ม 10</p>
          {data.ratingCount > 0 ? (
            <RatingColumns days={data.ratingDays} />
          ) : (
            <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
              กราฟจะขึ้นเมื่อมีลูกค้าให้คะแนนหลังได้รับสินค้า
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** ระหว่างรอตัวเลข (โครงเท่าของจริง หน้าจะไม่กระโดด) */
export function AdminDashboardSkeleton() {
  return (
    <div role="status" aria-label="กำลังโหลดตัวเลขสรุป" className="space-y-4">
      <div className="h-7 w-64 animate-pulse rounded bg-muted" />
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-72 animate-pulse rounded-2xl bg-muted" />
        <div className="h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
