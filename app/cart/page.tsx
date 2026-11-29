import type { Metadata } from "next";

import { ProtectedPage } from "@/components/auth/protected-page";
import { CartView } from "@/components/cart/cart-view";
import { CatalogHeader } from "@/components/catalog/catalog-states";
import { getCartContext } from "@/lib/orders/queries";

export const metadata: Metadata = { title: "ตะกร้าสินค้า" };

export default function CartPage() {
  return <ProtectedPage returnTo="/cart">{() => <CartContent />}</ProtectedPage>;
}

async function CartContent() {
  const { settings, contact } = await getCartContext();
  return (
    <>
      <CatalogHeader
        title="ตะกร้าสินค้า"
        description="ตรวจรายการ เลือกรับที่ร้านหรือจัดส่ง แล้วกดยืนยันเพื่อไปหน้าชำระเงินด้วย QR พร้อมเพย์"
      />
      <CartView settings={settings} contact={contact} />
    </>
  );
}
