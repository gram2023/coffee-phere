"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";

import { CheckboxField, TextareaField } from "@/components/admin/form-fields";
import { FormField } from "@/components/auth/form-field";
import { FormMessage } from "@/components/auth/form-message";
import { CartLineRow } from "@/components/cart/cart-line-row";
import { useCart } from "@/components/cart/use-cart";
import { OptionGroup } from "@/components/catalog/option-group";
import { Button } from "@/components/ui/button";
import { cartToOrderItems } from "@/lib/cart";
import { formatBaht } from "@/lib/catalog";
import { placeOrder } from "@/lib/orders/actions";
import { initialPlaceOrderState, type PlaceOrderState } from "@/lib/orders/form";
import type { CheckoutSettings, CustomerContact } from "@/lib/orders/queries";
import type { FulfillmentType } from "@/lib/supabase/database.types";

/** true เมื่อหน้าโหลดในเบราว์เซอร์เสร็จแล้ว (ตะกร้าอยู่ในเบราว์เซอร์ ฝั่งเซิร์ฟเวอร์มองไม่เห็น) */
function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

type CartViewProps = {
  settings: CheckoutSettings;
  contact: CustomerContact;
};

export function CartView({ settings, contact }: CartViewProps) {
  const hydrated = useHydrated();
  const cart = useCart();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [fulfillment, setFulfillment] = useState<FulfillmentType>("pickup");

  const [state, formAction, pending] = useActionState(
    async (prev: PlaceOrderState, formData: FormData) => {
      const result = await placeOrder(prev, formData);
      if (result.status === "success" && result.orderId) {
        cart.clear();
        router.push(`/checkout/${result.orderId}`);
      }
      return result;
    },
    initialPlaceOrderState,
  );

  // มี error → เลื่อนเคอร์เซอร์ไปช่องแรกที่ผิด หรือกล่องข้อความ
  useEffect(() => {
    if (state.status !== "error") return;
    const form = formRef.current;
    const target =
      form?.querySelector<HTMLElement>("[aria-invalid='true']") ??
      form?.querySelector<HTMLElement>("[role='alert']");
    target?.focus();
    target?.scrollIntoView({ block: "center" });
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  if (!hydrated) {
    return (
      <div className="page-shell pb-16" role="status" aria-label="กำลังโหลดตะกร้า">
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-2xl bg-muted" />
          <div className="h-24 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    );
  }

  if (cart.lines.length === 0 && state.status !== "success") {
    return (
      <div className="page-shell pb-16">
        <div className="rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
          <ShoppingBag className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
          <p className="mt-4 font-heading text-2xl font-extrabold">ตะกร้ายังว่าง</p>
          <p className="mt-1 text-muted-foreground">เลือกเครื่องดื่มหรือเมล็ดกาแฟ แล้วกด “ใส่ตะกร้า”</p>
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

  const deliveryFee = fulfillment === "delivery" ? settings.deliveryFee : 0;
  const errors = state.fieldErrors ?? {};
  const fulfillmentOptions = [
    { value: "pickup" as const, label: "รับที่ร้าน", hint: "ไม่มีค่าส่ง" },
    ...(settings.deliveryEnabled
      ? [
          {
            value: "delivery" as const,
            label: "จัดส่ง",
            hint: settings.deliveryFee > 0 ? `ค่าส่ง ${formatBaht(settings.deliveryFee)}` : "ส่งฟรี",
          },
        ]
      : []),
  ];

  return (
    <div className="page-shell grid gap-10 pb-16 lg:grid-cols-[1fr_24rem] lg:items-start lg:gap-12">
      <section aria-labelledby="cart-items-title">
        <h2 id="cart-items-title" className="font-heading text-2xl font-extrabold">
          รายการในตะกร้า ({cart.count.toLocaleString("th-TH")} ชิ้น)
        </h2>
        <ul className="mt-2 divide-y border-y">
          {cart.lines.map((line) => (
            <CartLineRow
              key={line.key}
              line={line}
              onQuantityChange={(quantity) => cart.setQuantity(line.key, quantity)}
              onRemove={() => cart.remove(line.key)}
            />
          ))}
        </ul>
        <p className="mt-4 text-sm">
          <Link
            href="/menu"
            className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            เลือกสินค้าเพิ่ม
          </Link>
        </p>
      </section>

      <form
        ref={formRef}
        noValidate
        onSubmit={onSubmit}
        aria-labelledby="checkout-title"
        className="space-y-6 rounded-2xl border bg-card p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]"
      >
        <h2 id="checkout-title" className="font-heading text-2xl font-extrabold">
          สั่งซื้อ
        </h2>
        <input type="hidden" name="items" value={JSON.stringify(cartToOrderItems(cart.lines))} />

        {!settings.paymentReady ? (
          <FormMessage tone="info">ร้านยังไม่เปิดรับชำระเงินออนไลน์ กรุณาติดต่อร้าน</FormMessage>
        ) : null}
        {state.status === "error" && state.message ? (
          <FormMessage tone="error">{state.message}</FormMessage>
        ) : null}

        <OptionGroup
          legend="รับสินค้าแบบไหน"
          name="fulfillment"
          value={fulfillment}
          onChange={setFulfillment}
          className={fulfillmentOptions.length === 1 ? "grid-cols-1" : "grid-cols-2"}
          options={fulfillmentOptions}
        />
        {!settings.deliveryEnabled ? (
          <p className="-mt-3 text-sm text-muted-foreground">ตอนนี้ร้านปิดบริการจัดส่ง รับที่ร้านได้อย่างเดียว</p>
        ) : null}

        <div className="space-y-4">
          <FormField
            id="checkout-name"
            name="customer_name"
            label="ชื่อผู้รับ"
            autoComplete="name"
            maxLength={100}
            defaultValue={contact.name}
            error={errors.customer_name}
          />
          <FormField
            id="checkout-phone"
            name="phone"
            label={fulfillment === "delivery" ? "เบอร์โทร" : "เบอร์โทร (ไม่บังคับ)"}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            defaultValue={contact.phone}
            hint="ร้านจะโทรหาเมื่อมีปัญหาเรื่องออร์เดอร์"
            error={errors.phone}
          />
          {fulfillment === "delivery" ? (
            <TextareaField
              id="checkout-address"
              name="address"
              label="ที่อยู่จัดส่ง"
              autoComplete="street-address"
              maxLength={500}
              rows={3}
              defaultValue={contact.address}
              hint="บ้านเลขที่ ซอย ถนน และจุดสังเกต"
              error={errors.address}
            />
          ) : null}
          <TextareaField
            id="checkout-note"
            name="note"
            label="หมายเหตุถึงร้าน (ไม่บังคับ)"
            maxLength={300}
            rows={2}
            placeholder="เช่น ไม่รับหลอด"
            error={errors.note}
          />
          <CheckboxField
            id="checkout-save-profile"
            name="save_profile"
            label="จำเบอร์โทรและที่อยู่ไว้ใช้ครั้งหน้า"
            defaultChecked
          />
        </div>

        <dl className="space-y-2 border-t pt-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">ราคาสินค้า</dt>
            <dd className="tabular-nums">{formatBaht(cart.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">ค่าส่ง</dt>
            <dd className="tabular-nums">{deliveryFee > 0 ? formatBaht(deliveryFee) : "ไม่มี"}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t pt-3">
            <dt className="font-semibold">รวมทั้งหมด</dt>
            <dd className="font-heading text-2xl font-extrabold tabular-nums">
              {formatBaht(cart.subtotal + deliveryFee)}
            </dd>
          </div>
        </dl>
        <p className="text-xs leading-relaxed text-muted-foreground">
          ร้านจะคิดยอดจากราคาปัจจุบันอีกครั้งตอนกดยืนยัน ยอดที่ต้องจ่ายจริงจะแสดงในหน้าชำระเงิน
        </p>

        <Button
          type="submit"
          className="h-13 w-full text-[17px]"
          disabled={pending || !settings.paymentReady || cart.lines.length === 0}
        >
          {pending ? "กำลังสร้างออร์เดอร์…" : "ยืนยันสั่งซื้อและไปชำระเงิน"}
        </Button>
      </form>
    </div>
  );
}
