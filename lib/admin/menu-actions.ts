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
import {
  adminClientOrNull,
  dbErrorState,
  NOT_ADMIN_STATE,
  removeImages,
} from "@/lib/admin/server-helpers";
import { CACHE_TAGS } from "@/lib/data/catalog";
import type { Database } from "@/lib/supabase/database.types";

type MenuValues = Database["public"]["Tables"]["menu_items"]["Insert"];

const PRICE_FIELDS = [
  ["price_hot", "ราคาร้อน"],
  ["price_iced", "ราคาเย็น"],
  ["price_frappe", "ราคาปั่น"],
] as const;

/** ตรวจค่าจากฟอร์มเมนู คืนค่าที่พร้อมบันทึก หรือข้อความ error ของแต่ละช่อง */
function parseMenuForm(formData: FormData): {
  values: MenuValues | null;
  fieldErrors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  const name = readText(formData, "name");
  if (!name) errors.name = "กรุณากรอกชื่อเมนู";
  else if (name.length > 80) errors.name = "ชื่อเมนูยาวเกิน 80 ตัวอักษร";

  const description = readText(formData, "description");
  if (description.length > 300) errors.description = "รายละเอียดยาวเกิน 300 ตัวอักษร";

  const category = readText(formData, "category");
  if (!category) errors.category = "กรุณากรอกหมวด เช่น กาแฟ";
  else if (category.length > 40) errors.category = "ชื่อหมวดยาวเกิน 40 ตัวอักษร";

  const prices: Record<(typeof PRICE_FIELDS)[number][0], number | null> = {
    price_hot: null,
    price_iced: null,
    price_frappe: null,
  };
  for (const [field, label] of PRICE_FIELDS) {
    const value = readInteger(formData, field, 1, 10000);
    if (value === "invalid") errors[field] = integerError(label, 1, 10000);
    else prices[field] = value;
  }
  const anyPriceError = PRICE_FIELDS.some(([field]) => errors[field]);
  if (!anyPriceError && Object.values(prices).every((price) => price === null)) {
    errors.price_hot = "ใส่ราคาอย่างน้อย 1 แบบ (ร้อน เย็น หรือปั่น)";
  }

  const sortOrder = readInteger(formData, "sort_order", -9999, 9999);
  if (sortOrder === "invalid") errors.sort_order = integerError("ลำดับ", -9999, 9999);

  const imagePath = readText(formData, "image_path");
  if (imagePath && !IMAGE_PATH_PATTERN.test(imagePath)) {
    errors.image = "รูปไม่ถูกต้อง กรุณาอัปโหลดใหม่";
  }

  if (hasFieldErrors(errors)) return { values: null, fieldErrors: errors };

  return {
    values: {
      name,
      description: description || null,
      category,
      ...prices,
      sweetness_enabled: readCheckbox(formData, "sweetness_enabled"),
      is_available: readCheckbox(formData, "is_available"),
      sort_order: sortOrder === "invalid" || sortOrder === null ? 0 : sortOrder,
      image_path: imagePath || null,
    },
    fieldErrors: {},
  };
}

/** เพิ่มเมนูใหม่ (ไม่มี id) หรือแก้เมนูเดิม (มี id) แล้วกลับไปหน้ารายการ */
export async function saveMenuItem(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (id && !UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบเมนูนี้" };

  const { values, fieldErrors } = parseMenuForm(formData);
  if (!values) {
    return { status: "error", message: "กรุณาแก้ช่องที่มีข้อความสีแดง", fieldErrors };
  }

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  let oldImage: string | null = null;
  if (id) {
    const { data: existing, error } = await supabase
      .from("menu_items")
      .select("image_path")
      .eq("id", id)
      .maybeSingle();
    if (error) return dbErrorState("menu-load", error);
    if (!existing) return { status: "error", message: "ไม่พบเมนูนี้ อาจถูกลบไปแล้ว" };
    oldImage = existing.image_path;

    const { error: updateError } = await supabase.from("menu_items").update(values).eq("id", id);
    if (updateError) return dbErrorState("menu-update", updateError);
  } else {
    const { error: insertError } = await supabase.from("menu_items").insert(values);
    if (insertError) return dbErrorState("menu-insert", insertError);
  }

  if (oldImage && oldImage !== values.image_path) {
    await removeImages(supabase, "menu", [oldImage]);
  }
  // หน้าเมนูของลูกค้าเห็นข้อมูลใหม่ทันที
  updateTag(CACHE_TAGS.menuItems);
  redirect(`/admin/menu?saved=${encodeURIComponent(values.name)}`);
}

/** ลบเมนูพร้อมรูป */
export async function deleteMenuItem(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบเมนูนี้" };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { data: deleted, error } = await supabase
    .from("menu_items")
    .delete()
    .eq("id", id)
    .select("image_path")
    .maybeSingle();
  if (error) return dbErrorState("menu-delete", error);
  if (!deleted) return { status: "error", message: "ไม่พบเมนูนี้ อาจถูกลบไปแล้ว" };

  await removeImages(supabase, "menu", [deleted.image_path]);
  updateTag(CACHE_TAGS.menuItems);
  refresh();
  return { status: "success" };
}

/** เปิดขาย / ปิดขาย (หมดชั่วคราว) */
export async function setMenuAvailability(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบเมนูนี้" };
  const available = readText(formData, "available") === "true";

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { error } = await supabase
    .from("menu_items")
    .update({ is_available: available })
    .eq("id", id);
  if (error) return dbErrorState("menu-availability", error);

  updateTag(CACHE_TAGS.menuItems);
  refresh();
  return { status: "success" };
}
