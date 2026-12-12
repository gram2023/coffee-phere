"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import {
  hasFieldErrors,
  IMAGE_PATH_PATTERN,
  integerError,
  readCheckbox,
  readInteger,
  readText,
  UUID_PATTERN,
  type AdminFormState,
} from "@/lib/admin/form";
import { HIGHLIGHT_ICON_OPTIONS, HIGHLIGHT_ROWS, OPEN_HOURS_ROWS } from "@/lib/admin/home-limits";
import { isValidPromptPayId, normalizePromptPayId } from "@/lib/promptpay";
import {
  adminClientOrNull,
  dbErrorState,
  NOT_ADMIN_STATE,
  removeImages,
} from "@/lib/admin/server-helpers";
import { SHOP_CACHE_TAGS } from "@/lib/data/shop";
import type { Database } from "@/lib/supabase/database.types";

type ShopInfoValues = Database["public"]["Tables"]["shop_info"]["Insert"];
type ReviewValues = Database["public"]["Tables"]["shop_reviews"]["Insert"];

const ICON_VALUES: readonly string[] = HIGHLIGHT_ICON_OPTIONS.map((option) => option.value);
const FIX_FIELDS_MESSAGE = "กรุณาแก้ช่องที่มีข้อความสีแดง";

function checkLength(
  errors: Record<string, string>,
  field: string,
  value: string,
  max: number,
  label: string,
  required = false,
) {
  if (required && !value) errors[field] = `กรุณากรอก${label}`;
  else if (value.length > max) errors[field] = `${label}ยาวเกิน ${max} ตัวอักษร`;
}

// =====================================================================
// ข้อมูลร้าน
// =====================================================================

function parseShopInfoForm(formData: FormData): {
  values: ShopInfoValues | null;
  fieldErrors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  const name = readText(formData, "name");
  checkLength(errors, "name", name, 80, "ชื่อร้าน", true);
  const tagline = readText(formData, "tagline");
  checkLength(errors, "tagline", tagline, 80, "สโลแกน", true);
  const heroText = readText(formData, "hero_text");
  checkLength(errors, "hero_text", heroText, 300, "ข้อความส่วนบน");
  const intro = readText(formData, "intro").replace(/\r\n/g, "\n");
  checkLength(errors, "intro", intro, 2000, "ข้อความแนะนำร้าน");
  const address = readText(formData, "address");
  checkLength(errors, "address", address, 300, "ที่อยู่");
  const lineId = readText(formData, "line_id");
  checkLength(errors, "line_id", lineId, 50, "LINE ID");

  const phone = readText(formData, "phone");
  if (phone.length > 20) errors.phone = "เบอร์โทรยาวเกิน 20 ตัวอักษร";
  else if (phone && !/^[0-9+\-\s()]+$/.test(phone)) errors.phone = "เบอร์โทรใส่ได้เฉพาะตัวเลข ขีด และวงเล็บ";

  const mapUrl = readText(formData, "map_url");
  if (mapUrl) {
    let valid = mapUrl.length <= 500 && mapUrl.startsWith("https://");
    try {
      new URL(mapUrl);
    } catch {
      valid = false;
    }
    if (!valid) errors.map_url = "ลิงก์แผนที่ต้องขึ้นต้นด้วย https:// (คัดลอกจากปุ่ม “แชร์” ใน Google Maps)";
  }

  const heroImagePath = readText(formData, "hero_image_path");
  if (heroImagePath && !IMAGE_PATH_PATTERN.test(heroImagePath)) {
    errors.hero_image = "รูปไม่ถูกต้อง กรุณาอัปโหลดใหม่";
  }
  const logoImagePath = readText(formData, "logo_image_path");
  if (logoImagePath && !IMAGE_PATH_PATTERN.test(logoImagePath)) {
    errors.logo_image = "รูปไม่ถูกต้อง กรุณาอัปโหลดใหม่";
  }
  const heroBackgroundPath = readText(formData, "hero_background_path");
  if (heroBackgroundPath && !IMAGE_PATH_PATTERN.test(heroBackgroundPath)) {
    errors.hero_background = "รูปไม่ถูกต้อง กรุณาอัปโหลดใหม่";
  }

  // จุดเด่น: แถวที่ว่างทั้งแถวจะถูกข้าม
  const highlights: { icon: string; title: string; description: string }[] = [];
  for (let i = 0; i < HIGHLIGHT_ROWS; i++) {
    const title = readText(formData, `highlight_title_${i}`);
    const description = readText(formData, `highlight_description_${i}`);
    const icon = readText(formData, `highlight_icon_${i}`);
    if (!title && !description) continue;
    if (!title) errors[`highlight_title_${i}`] = "กรอกหัวข้อ หรือลบรายละเอียดออกให้ว่างทั้งแถว";
    else if (title.length > 60) errors[`highlight_title_${i}`] = "หัวข้อยาวเกิน 60 ตัวอักษร";
    if (description.length > 150) {
      errors[`highlight_description_${i}`] = "รายละเอียดยาวเกิน 150 ตัวอักษร";
    }
    highlights.push({ icon: ICON_VALUES.includes(icon) ? icon : "flame", title, description });
  }

  // เวลาเปิดปิด: แถวที่ว่างทั้งแถวจะถูกข้าม
  const openHours: { days: string; time: string }[] = [];
  for (let i = 0; i < OPEN_HOURS_ROWS; i++) {
    const days = readText(formData, `hours_days_${i}`);
    const time = readText(formData, `hours_time_${i}`);
    if (!days && !time) continue;
    if (!days) errors[`hours_days_${i}`] = "กรอกวัน หรือลบเวลาออกให้ว่างทั้งแถว";
    else if (days.length > 40) errors[`hours_days_${i}`] = "ยาวเกิน 40 ตัวอักษร";
    if (!time) errors[`hours_time_${i}`] = "กรอกเวลา หรือลบวันออกให้ว่างทั้งแถว";
    else if (time.length > 40) errors[`hours_time_${i}`] = "ยาวเกิน 40 ตัวอักษร";
    openHours.push({ days, time });
  }

  if (hasFieldErrors(errors)) return { values: null, fieldErrors: errors };

  return {
    values: {
      id: 1,
      name,
      tagline,
      hero_text: heroText || null,
      intro: intro || null,
      highlights,
      address: address || null,
      phone: phone || null,
      line_id: lineId || null,
      open_hours: openHours,
      map_url: mapUrl || null,
      hero_image_path: heroImagePath || null,
      logo_image_path: logoImagePath || null,
      hero_background_path: heroBackgroundPath || null,
    },
    fieldErrors: {},
  };
}

/** รูปเดิมที่ไม่มีช่องไหนใช้แล้ว (ถูกเปลี่ยนหรือเอาออก) จึงลบได้ ไม่ลบรูปที่ยังใช้อยู่ */
function staleImagePaths(before: (string | null | undefined)[], after: (string | null | undefined)[]): string[] {
  const kept = new Set(after.filter(Boolean));
  return [...new Set(before)].filter((path): path is string => Boolean(path) && !kept.has(path));
}

export async function saveShopInfo(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { values, fieldErrors } = parseShopInfoForm(formData);
  if (!values) return { status: "error", message: FIX_FIELDS_MESSAGE, fieldErrors };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { data: existing, error: loadError } = await supabase
    .from("shop_info")
    .select("hero_image_path, logo_image_path, hero_background_path")
    .eq("id", 1)
    .maybeSingle();
  if (loadError) return dbErrorState("shop-load", loadError);

  // ยังไม่มีแถวข้อมูลร้าน = สร้างใหม่ มีแล้ว = แก้ไข
  const { error } = await supabase.from("shop_info").upsert(values, { onConflict: "id" });
  if (error) return dbErrorState("shop-save", error);

  const stale = staleImagePaths(
    [existing?.hero_image_path, existing?.logo_image_path, existing?.hero_background_path],
    [values.hero_image_path, values.logo_image_path, values.hero_background_path],
  );
  if (stale.length > 0) await removeImages(supabase, "gallery", stale);
  updateTag(SHOP_CACHE_TAGS.shopInfo);
  refresh();
  return { status: "success", message: "บันทึกข้อมูลร้านแล้ว หน้าแรกอัปเดตแล้ว" };
}

// =====================================================================
// รูปบรรยากาศ
// =====================================================================

function parseGalleryFields(formData: FormData, errors: Record<string, string>) {
  const caption = readText(formData, "caption");
  checkLength(errors, "caption", caption, 120, "คำบรรยายรูป", true);
  const sortOrder = readInteger(formData, "sort_order", -9999, 9999);
  if (sortOrder === "invalid") errors.sort_order = integerError("ลำดับ", -9999, 9999);
  return { caption, sort_order: sortOrder === "invalid" || sortOrder === null ? 0 : sortOrder };
}

export async function addGalleryImage(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const errors: Record<string, string> = {};
  const imagePath = readText(formData, "image_path");
  if (!imagePath) errors.image = "กรุณาเลือกรูปก่อน";
  else if (!IMAGE_PATH_PATTERN.test(imagePath)) errors.image = "รูปไม่ถูกต้อง กรุณาอัปโหลดใหม่";
  const fields = parseGalleryFields(formData, errors);
  if (hasFieldErrors(errors)) return { status: "error", message: FIX_FIELDS_MESSAGE, fieldErrors: errors };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { error } = await supabase.from("gallery_images").insert({ image_path: imagePath, ...fields });
  if (error) return dbErrorState("gallery-insert", error);

  updateTag(SHOP_CACHE_TAGS.galleryImages);
  refresh();
  return { status: "success", message: `เพิ่มรูป “${fields.caption}” แล้ว` };
}

export async function updateGalleryImage(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบรูปนี้" };
  const errors: Record<string, string> = {};
  const fields = parseGalleryFields(formData, errors);
  if (hasFieldErrors(errors)) return { status: "error", message: FIX_FIELDS_MESSAGE, fieldErrors: errors };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { error } = await supabase.from("gallery_images").update(fields).eq("id", id);
  if (error) return dbErrorState("gallery-update", error);

  updateTag(SHOP_CACHE_TAGS.galleryImages);
  refresh();
  return { status: "success", message: "บันทึกแล้ว" };
}

export async function deleteGalleryImage(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบรูปนี้" };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { data: deleted, error } = await supabase
    .from("gallery_images")
    .delete()
    .eq("id", id)
    .select("image_path")
    .maybeSingle();
  if (error) return dbErrorState("gallery-delete", error);
  if (!deleted) return { status: "error", message: "ไม่พบรูปนี้ อาจถูกลบไปแล้ว" };

  await removeImages(supabase, "gallery", [deleted.image_path]);
  updateTag(SHOP_CACHE_TAGS.galleryImages);
  refresh();
  return { status: "success" };
}

// =====================================================================
// รีวิว
// =====================================================================

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseReviewForm(formData: FormData): {
  values: ReviewValues | null;
  fieldErrors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  const reviewerName = readText(formData, "reviewer_name");
  checkLength(errors, "reviewer_name", reviewerName, 60, "ชื่อผู้รีวิว", true);
  const content = readText(formData, "content");
  checkLength(errors, "content", content, 500, "ข้อความรีวิว", true);

  const stars = readInteger(formData, "stars", 1, 5);
  if (stars === null || stars === "invalid") errors.stars = "กรุณาเลือกคะแนน 1–5 ดาว";

  const visitedOn = readText(formData, "visited_on");
  if (visitedOn) {
    const parsed = new Date(`${visitedOn}T00:00:00Z`);
    if (!DATE_PATTERN.test(visitedOn) || Number.isNaN(parsed.getTime())) {
      errors.visited_on = "วันที่ไม่ถูกต้อง";
    }
  }

  const sortOrder = readInteger(formData, "sort_order", -9999, 9999);
  if (sortOrder === "invalid") errors.sort_order = integerError("ลำดับ", -9999, 9999);

  if (hasFieldErrors(errors) || typeof stars !== "number") {
    return { values: null, fieldErrors: errors };
  }

  return {
    values: {
      reviewer_name: reviewerName,
      content,
      stars,
      visited_on: visitedOn || null,
      is_visible: readCheckbox(formData, "is_visible"),
      sort_order: sortOrder === "invalid" || sortOrder === null ? 0 : sortOrder,
    },
    fieldErrors: {},
  };
}

/** เพิ่มรีวิว (ไม่มี id) หรือแก้รีวิวเดิม แล้วกลับไปหน้ารายการรีวิว */
export async function saveReview(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (id && !UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบรีวิวนี้" };

  const { values, fieldErrors } = parseReviewForm(formData);
  if (!values) return { status: "error", message: FIX_FIELDS_MESSAGE, fieldErrors };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  if (id) {
    const { data: updated, error } = await supabase
      .from("shop_reviews")
      .update(values)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) return dbErrorState("review-update", error);
    if (!updated) return { status: "error", message: "ไม่พบรีวิวนี้ อาจถูกลบไปแล้ว" };
  } else {
    const { error } = await supabase.from("shop_reviews").insert(values);
    if (error) return dbErrorState("review-insert", error);
  }

  updateTag(SHOP_CACHE_TAGS.shopReviews);
  redirect(`/admin/home/reviews?saved=${encodeURIComponent(values.reviewer_name)}`);
}

export async function deleteReview(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบรีวิวนี้" };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { data: deleted, error } = await supabase
    .from("shop_reviews")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return dbErrorState("review-delete", error);
  if (!deleted) return { status: "error", message: "ไม่พบรีวิวนี้ อาจถูกลบไปแล้ว" };

  updateTag(SHOP_CACHE_TAGS.shopReviews);
  refresh();
  return { status: "success" };
}

/** แสดง / ซ่อนรีวิวในหน้าแรก (ใช้ชื่อช่อง available เหมือนปุ่มเปิด/ปิดขาย) */
export async function setReviewVisibility(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบรีวิวนี้" };
  const visible = readText(formData, "available") === "true";

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { error } = await supabase.from("shop_reviews").update({ is_visible: visible }).eq("id", id);
  if (error) return dbErrorState("review-visibility", error);

  updateTag(SHOP_CACHE_TAGS.shopReviews);
  refresh();
  return { status: "success" };
}

// =====================================================================
// การชำระเงินและจัดส่ง
// =====================================================================

export async function saveShopSettings(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const errors: Record<string, string> = {};

  const rawPromptPay = readText(formData, "promptpay_id");
  const promptpayId = normalizePromptPayId(rawPromptPay);
  if (rawPromptPay && !isValidPromptPayId(rawPromptPay)) {
    errors.promptpay_id =
      "ใส่เบอร์มือถือ 10 หลัก (ขึ้นต้นด้วย 0) เลขบัตร 13 หลัก หรือ e-Wallet ID 15 หลัก";
  }

  const deliveryFee = readInteger(formData, "delivery_fee", 0, 1000);
  if (deliveryFee === "invalid") errors.delivery_fee = integerError("ค่าส่ง", 0, 1000);

  if (hasFieldErrors(errors)) return { status: "error", message: FIX_FIELDS_MESSAGE, fieldErrors: errors };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { error } = await supabase.from("shop_settings").upsert(
    {
      id: 1,
      promptpay_id: promptpayId || null,
      delivery_enabled: readCheckbox(formData, "delivery_enabled"),
      delivery_fee: deliveryFee === "invalid" || deliveryFee === null ? 0 : deliveryFee,
    },
    { onConflict: "id" },
  );
  if (error) return dbErrorState("settings-save", error);

  refresh();
  return {
    status: "success",
    message: promptpayId
      ? "บันทึกแล้ว ลูกค้าสั่งซื้อและสแกน QR จ่ายเงินได้แล้ว"
      : "บันทึกแล้ว แต่ยังไม่มีเบอร์พร้อมเพย์ ลูกค้าจะยังสั่งซื้อไม่ได้",
  };
}
