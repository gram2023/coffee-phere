import { AboutSection } from "@/components/home/about-section";
import { FeaturedMenuSection } from "@/components/home/featured-menu-section";
import { GallerySection } from "@/components/home/gallery-section";
import { HeroSection } from "@/components/home/hero-section";
import { OrderCtaSection } from "@/components/home/order-cta-section";
import { ReviewsSection } from "@/components/home/reviews-section";
import { VisitSection } from "@/components/home/visit-section";
import { WhyUsSection } from "@/components/home/why-us-section";
import { getMenuItems } from "@/lib/data/catalog";
import { getGalleryPhotos, getShopInfo, getShopReviews } from "@/lib/data/shop";

// ข้อมูลทั้งหมดมาจากฟังก์ชันที่เก็บผลไว้ใช้ซ้ำ หน้าแรกจึงสร้างไว้ล่วงหน้าได้ (โหลดเร็ว)
export default async function HomePage() {
  const [shop, photos, reviews, menuItems] = await Promise.all([
    getShopInfo(),
    getGalleryPhotos(),
    getShopReviews(),
    // เมนูโหลดไม่ได้ = ไม่แสดงส่วนเมนูแนะนำ (หน้าแรกยังเปิดได้)
    getMenuItems().catch((error: unknown) => {
      console.error(error);
      return [];
    }),
  ]);

  // เรียงตามรูปตัวอย่างของเจ้าของร้าน (docs/superpowers/specs/2026-12-13-coffee-cream-redesign-design.md ข้อ 4)
  return (
    <>
      <HeroSection shop={shop} />
      <AboutSection shop={shop} />
      <FeaturedMenuSection items={menuItems} />
      <WhyUsSection highlights={shop.highlights} />
      <OrderCtaSection imageUrl={photos[0]?.url ?? null} />
      <ReviewsSection reviews={reviews} />
      <GallerySection photos={photos} />
      <VisitSection shop={shop} />
    </>
  );
}
