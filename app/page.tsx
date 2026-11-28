import { AboutSection } from "@/components/home/about-section";
import { GallerySection } from "@/components/home/gallery-section";
import { HeroSection } from "@/components/home/hero-section";
import { ReviewsSection } from "@/components/home/reviews-section";
import { VisitSection } from "@/components/home/visit-section";
import { getGalleryPhotos, getShopInfo, getShopReviews } from "@/lib/data/shop";

// ข้อมูลทั้งหมดมาจากฟังก์ชันที่เก็บผลไว้ใช้ซ้ำ หน้าแรกจึงสร้างไว้ล่วงหน้าได้ (โหลดเร็ว)
export default async function HomePage() {
  const [shop, photos, reviews] = await Promise.all([
    getShopInfo(),
    getGalleryPhotos(),
    getShopReviews(),
  ]);

  return (
    <>
      <HeroSection shop={shop} />
      <GallerySection photos={photos} />
      <AboutSection shop={shop} />
      <ReviewsSection reviews={reviews} />
      <VisitSection shop={shop} />
    </>
  );
}
