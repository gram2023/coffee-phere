import { AboutSection } from "@/components/home/about-section";
import { FeaturedBeansSection } from "@/components/home/featured-beans-section";
import { FeaturedMenuSection } from "@/components/home/featured-menu-section";
import { GallerySection } from "@/components/home/gallery-section";
import { HeroSection } from "@/components/home/hero-section";
import { OrderCtaSection } from "@/components/home/order-cta-section";
import { ProcessSection } from "@/components/home/process-section";
import { ReviewsSection } from "@/components/home/reviews-section";
import { VisitSection } from "@/components/home/visit-section";
import { WhyUsSection } from "@/components/home/why-us-section";
import { getCoffeeBeans, getMenuItems } from "@/lib/data/catalog";
import { getGalleryPhotos, getShopInfo, getShopReviews } from "@/lib/data/shop";

// ข้อมูลทั้งหมดมาจากฟังก์ชันที่เก็บผลไว้ใช้ซ้ำ หน้าแรกจึงสร้างไว้ล่วงหน้าได้ (โหลดเร็ว)
export default async function HomePage() {
  const [shop, photos, reviews, menuItems, beans] = await Promise.all([
    getShopInfo(),
    getGalleryPhotos(),
    getShopReviews(),
    // เมนูหรือเมล็ดโหลดไม่ได้ = ไม่แสดงส่วนนั้น (หน้าแรกยังเปิดได้)
    getMenuItems().catch((error: unknown) => {
      console.error(error);
      return [];
    }),
    getCoffeeBeans().catch((error: unknown) => {
      console.error(error);
      return [];
    }),
  ]);

  // เรียงตามรูปตัวอย่างของเจ้าของร้าน (docs/superpowers/specs/2026-12-30-tomato-peach-redesign-design.md ข้อ 5)
  return (
    <>
      <HeroSection shop={shop} />
      {/* รูปแรกของแกลเลอรีใช้กับแถบชวนสั่ง จึงเริ่มจากรูปที่สอง */}
      <AboutSection shop={shop} photos={photos.slice(1)} />
      <WhyUsSection highlights={shop.highlights} />
      <FeaturedMenuSection items={menuItems} />
      <OrderCtaSection imageUrl={photos[0]?.url ?? null} highlights={shop.highlights} />
      <FeaturedBeansSection beans={beans} />
      <ProcessSection />
      <GallerySection photos={photos} />
      <ReviewsSection reviews={reviews} />
      <VisitSection shop={shop} />
    </>
  );
}
