import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { RatingList } from "@/components/admin/rating-list";
import { FormMessage } from "@/components/auth/form-message";
import { ProtectedPage } from "@/components/auth/protected-page";
import { getRecentRatings, type RatingListItem } from "@/lib/admin/dashboard";

export const metadata: Metadata = { title: "คะแนนจากลูกค้า" };

const BACK = { href: "/admin", label: "หลังร้าน" };

export default function AdminRatingsPage() {
  return (
    <ProtectedPage returnTo="/admin/ratings" roles={["admin"]}>
      {() => <RatingsContent />}
    </ProtectedPage>
  );
}

async function RatingsContent() {
  let ratings: RatingListItem[] | null = null;
  try {
    ratings = await getRecentRatings();
  } catch (error) {
    console.error(error);
  }

  const average =
    ratings && ratings.length > 0
      ? Math.round((ratings.reduce((sum, rating) => sum + rating.score, 0) / ratings.length) * 10) / 10
      : null;

  return (
    <>
      <AdminPageHeader
        title="คะแนนจากลูกค้า"
        description={
          average !== null && ratings
            ? `เฉลี่ย ${average}/10 จาก ${ratings.length} คะแนนล่าสุด`
            : "คะแนนความพึงพอใจที่ลูกค้าให้หลังได้รับสินค้า"
        }
        back={BACK}
      />
      <div className="page-shell max-w-3xl pb-16">
        {!ratings ? (
          <FormMessage tone="error">
            โหลดคะแนนไม่สำเร็จ กรุณารีเฟรชหน้านี้ ถ้ายังไม่ได้ ให้ตรวจว่ารันไฟล์
            supabase/migrations/0005_ratings.sql แล้ว
          </FormMessage>
        ) : ratings.length === 0 ? (
          <p className="rounded-2xl border border-dashed bg-card px-6 py-12 text-center text-muted-foreground">
            ยังไม่มีคะแนน ลูกค้าจะให้คะแนนได้หลังกด “รับสินค้าแล้ว”
          </p>
        ) : (
          <RatingList ratings={ratings} />
        )}
      </div>
    </>
  );
}
