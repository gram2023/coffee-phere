import "server-only";

import { connection } from "next/server";

import type { FulfillmentType, OrderStatus } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

const DAY_MS = 24 * 60 * 60 * 1000;
/** เวลาไทย UTC+7 ไม่มีปรับเวลาฤดูร้อน */
const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;

/** "2026-12-01" ตามเวลาไทย (เซิร์ฟเวอร์อาจตั้งเวลาเป็น UTC) */
function bangkokDateKey(ms: number): string {
  return new Date(ms + BANGKOK_OFFSET_MS).toISOString().slice(0, 10);
}

function startOfBangkokDay(key: string): number {
  return Date.parse(`${key}T00:00:00+07:00`);
}

function formatThaiDay(ms: number, options: Intl.DateTimeFormatOptions): string {
  return new Date(ms).toLocaleDateString("th-TH", { ...options, timeZone: "Asia/Bangkok" });
}

/** ร้านยืนยันสลิปแล้ว = นับเป็นยอดขาย (ไม่นับรอตรวจ สลิปไม่ผ่าน หรือยกเลิก) */
const SALES_STATUSES: OrderStatus[] = ["accepted", "preparing", "ready", "delivering", "completed"];

/** กลุ่มสถานะบนแดชบอร์ด เรียงตามขั้นตอนของออร์เดอร์ ส่วนที่ไม่สำเร็จอยู่ท้าย */
const STATUS_GROUPS: { key: string; label: string; statuses: OrderStatus[] }[] = [
  { key: "pending", label: "รอชำระเงิน", statuses: ["pending_payment"] },
  { key: "review", label: "รอตรวจสลิป", statuses: ["paid"] },
  { key: "making", label: "กำลังทำ", statuses: ["accepted", "preparing"] },
  { key: "handoff", label: "พร้อมรับ / กำลังส่ง", statuses: ["ready", "delivering"] },
  { key: "done", label: "ส่งมอบแล้ว", statuses: ["completed"] },
  { key: "rejected", label: "สลิปไม่ผ่าน", statuses: ["rejected"] },
  { key: "cancelled", label: "ยกเลิก", statuses: ["cancelled"] },
];

export type StatusCount = { key: string; label: string; count: number };

export type RatingDay = {
  key: string;
  /** "พฤ" หรือ "วันนี้" */
  weekday: string;
  /** "1 ธ.ค." */
  date: string;
  /** null = วันนั้นไม่มีคะแนน */
  average: number | null;
  count: number;
};

export type DashboardData = {
  /** "วันจันทร์ที่ 1 ธันวาคม 2569" */
  todayLabel: string;
  sales: number;
  salesOrders: number;
  totalOrders: number;
  statusCounts: StatusCount[];
  ratingDays: RatingDay[];
  ratingAverage: number | null;
  ratingCount: number;
};

function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * ตัวเลขของแดชบอร์ด: ยอดขายและออร์เดอร์ "วันนี้" ตามเวลาไทย และคะแนน 7 วันล่าสุด (รวมวันนี้)
 * อ่านด้วยสิทธิ์ของแอดมิน (RLS ให้แอดมินเห็นทุกออร์เดอร์และทุกคะแนน)
 */
export async function getDashboardData(): Promise<DashboardData> {
  // ใช้เวลาปัจจุบัน → ต้องคำนวณตอนมีคนเปิดหน้าเท่านั้น ไม่ใช่ตอน build
  await connection();
  const now = Date.now();
  const todayKey = bangkokDateKey(now);
  const todayStart = startOfBangkokDay(todayKey);
  const weekStart = todayStart - 6 * DAY_MS;

  const supabase = await createClient();
  const [ordersResult, ratingsResult] = await Promise.all([
    supabase
      .from("orders")
      .select("status, total")
      .gte("created_at", new Date(todayStart).toISOString())
      .limit(5000),
    supabase
      .from("ratings")
      .select("score, created_at")
      .gte("created_at", new Date(weekStart).toISOString())
      .limit(5000),
  ]);
  if (ordersResult.error) throw new Error(`โหลดออร์เดอร์วันนี้ไม่สำเร็จ: ${ordersResult.error.message}`);
  if (ratingsResult.error) throw new Error(`โหลดคะแนนไม่สำเร็จ: ${ratingsResult.error.message}`);

  const orders = ordersResult.data;
  const sold = orders.filter((order) => SALES_STATUSES.includes(order.status));

  const statusCounts = STATUS_GROUPS.map((group) => ({
    key: group.key,
    label: group.label,
    count: orders.filter((order) => group.statuses.includes(order.status)).length,
  }));

  const ratingDays: RatingDay[] = Array.from({ length: 7 }, (_, index) => {
    const dayStart = weekStart + index * DAY_MS;
    const key = bangkokDateKey(dayStart);
    const scores = ratingsResult.data
      .filter((rating) => bangkokDateKey(Date.parse(rating.created_at)) === key)
      .map((rating) => rating.score);
    return {
      key,
      // แบบสั้นสุด (อา จ อ พ พฤ ศ ส) ให้พอดี 7 คอลัมน์บนมือถือ
      weekday: key === todayKey ? "วันนี้" : formatThaiDay(dayStart, { weekday: "narrow" }),
      date: formatThaiDay(dayStart, { day: "numeric", month: "short" }),
      average: scores.length > 0 ? roundOne(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
      count: scores.length,
    };
  });

  const allScores = ratingsResult.data.map((rating) => rating.score);

  return {
    todayLabel: formatThaiDay(now, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    sales: sold.reduce((sum, order) => sum + order.total, 0),
    salesOrders: sold.length,
    totalOrders: orders.length,
    statusCounts,
    ratingDays,
    ratingAverage:
      allScores.length > 0 ? roundOne(allScores.reduce((sum, score) => sum + score, 0) / allScores.length) : null,
    ratingCount: allScores.length,
  };
}

export type RatingListItem = {
  id: string;
  score: number;
  comment: string | null;
  createdAt: string;
  orderNo: string | null;
  customerName: string | null;
  fulfillment: FulfillmentType | null;
};

const MAX_LISTED_RATINGS = 100;

/** คะแนนล่าสุด พร้อมเลขออร์เดอร์และชื่อผู้รับ (สำหรับหน้า /admin/ratings) */
export async function getRecentRatings(): Promise<RatingListItem[]> {
  const supabase = await createClient();
  const { data: ratings, error } = await supabase
    .from("ratings")
    .select("id, order_id, score, comment, created_at")
    .order("created_at", { ascending: false })
    .limit(MAX_LISTED_RATINGS);
  if (error) throw new Error(`โหลดคะแนนไม่สำเร็จ: ${error.message}`);
  if (ratings.length === 0) return [];

  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("id, order_no, customer_name, fulfillment")
    .in(
      "id",
      ratings.map((rating) => rating.order_id),
    );
  if (ordersError) throw new Error(`โหลดออร์เดอร์ของคะแนนไม่สำเร็จ: ${ordersError.message}`);
  const byId = new Map(orders.map((order) => [order.id, order]));

  return ratings.map((rating) => {
    const order = byId.get(rating.order_id);
    return {
      id: rating.id,
      score: rating.score,
      comment: rating.comment,
      createdAt: rating.created_at,
      orderNo: order?.order_no ?? null,
      customerName: order?.customer_name ?? null,
      fulfillment: order?.fulfillment ?? null,
    };
  });
}
