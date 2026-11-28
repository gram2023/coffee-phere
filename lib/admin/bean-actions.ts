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
import type { BeanType, Database, RoastLevel } from "@/lib/supabase/database.types";

type BeanValues = Database["public"]["Tables"]["coffee_beans"]["Insert"];

const BEAN_TYPES: readonly BeanType[] = ["arabica", "robusta", "blend"];
const ROAST_LEVELS: readonly RoastLevel[] = ["light", "medium", "dark"];

/** ตรวจค่าจากฟอร์มเมล็ดกาแฟ */
function parseBeanForm(formData: FormData): {
  values: BeanValues | null;
  fieldErrors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  const name = readText(formData, "name");
  if (!name) errors.name = "กรุณากรอกชื่อเมล็ดกาแฟ";
  else if (name.length > 80) errors.name = "ชื่อยาวเกิน 80 ตัวอักษร";

  const description = readText(formData, "description");
  if (description.length > 300) errors.description = "รายละเอียดยาวเกิน 300 ตัวอักษร";

  const beanType = readText(formData, "bean_type") as BeanType;
  if (!BEAN_TYPES.includes(beanType)) errors.bean_type = "กรุณาเลือกชนิดเมล็ด";

  const origin = readText(formData, "origin");
  if (!origin) errors.origin = "กรุณากรอกแหล่งปลูก";
  else if (origin.length > 120) errors.origin = "แหล่งปลูกยาวเกิน 120 ตัวอักษร";

  const roastLevel = readText(formData, "roast_level") as RoastLevel;
  if (!ROAST_LEVELS.includes(roastLevel)) errors.roast_level = "กรุณาเลือกระดับการคั่ว";

  const tastingNotes = readText(formData, "tasting_notes");
  if (tastingNotes.length > 120) errors.tasting_notes = "กลิ่นรสยาวเกิน 120 ตัวอักษร";

  const packSize = readInteger(formData, "pack_size_g", 1, 10000);
  if (packSize === null) errors.pack_size_g = "กรุณากรอกขนาดบรรจุ (กรัม)";
  else if (packSize === "invalid") errors.pack_size_g = integerError("ขนาดบรรจุ", 1, 10000);

  const price = readInteger(formData, "price", 1, 100000);
  if (price === null) errors.price = "กรุณากรอกราคา";
  else if (price === "invalid") errors.price = integerError("ราคา", 1, 100000);

  const stock = readInteger(formData, "stock", 0, 100000);
  if (stock === null) errors.stock = "กรุณากรอกจำนวนในสต็อก (ใส่ 0 ถ้าหมด)";
  else if (stock === "invalid") errors.stock = integerError("จำนวนในสต็อก", 0, 100000);

  const sortOrder = readInteger(formData, "sort_order", -9999, 9999);
  if (sortOrder === "invalid") errors.sort_order = integerError("ลำดับ", -9999, 9999);

  const imagePath = readText(formData, "image_path");
  if (imagePath && !IMAGE_PATH_PATTERN.test(imagePath)) {
    errors.image = "รูปไม่ถูกต้อง กรุณาอัปโหลดใหม่";
  }

  if (
    hasFieldErrors(errors) ||
    typeof packSize !== "number" ||
    typeof price !== "number" ||
    typeof stock !== "number"
  ) {
    return { values: null, fieldErrors: errors };
  }

  return {
    values: {
      name,
      description: description || null,
      bean_type: beanType,
      origin,
      roast_level: roastLevel,
      tasting_notes: tastingNotes || null,
      pack_size_g: packSize,
      price,
      stock,
      is_available: readCheckbox(formData, "is_available"),
      sort_order: sortOrder === "invalid" || sortOrder === null ? 0 : sortOrder,
      image_path: imagePath || null,
    },
    fieldErrors: {},
  };
}

/** เพิ่มเมล็ดกาแฟใหม่ (ไม่มี id) หรือแก้ของเดิม (มี id) แล้วกลับไปหน้ารายการ */
export async function saveCoffeeBean(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (id && !UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบเมล็ดกาแฟนี้" };

  const { values, fieldErrors } = parseBeanForm(formData);
  if (!values) {
    return { status: "error", message: "กรุณาแก้ช่องที่มีข้อความสีแดง", fieldErrors };
  }

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  let oldImage: string | null = null;
  if (id) {
    const { data: existing, error } = await supabase
      .from("coffee_beans")
      .select("image_path")
      .eq("id", id)
      .maybeSingle();
    if (error) return dbErrorState("bean-load", error);
    if (!existing) return { status: "error", message: "ไม่พบเมล็ดกาแฟนี้ อาจถูกลบไปแล้ว" };
    oldImage = existing.image_path;

    const { error: updateError } = await supabase.from("coffee_beans").update(values).eq("id", id);
    if (updateError) return dbErrorState("bean-update", updateError);
  } else {
    const { error: insertError } = await supabase.from("coffee_beans").insert(values);
    if (insertError) return dbErrorState("bean-insert", insertError);
  }

  if (oldImage && oldImage !== values.image_path) {
    await removeImages(supabase, "beans", [oldImage]);
  }
  updateTag(CACHE_TAGS.coffeeBeans);
  redirect(`/admin/beans?saved=${encodeURIComponent(values.name)}`);
}

/** ลบเมล็ดกาแฟพร้อมรูป */
export async function deleteCoffeeBean(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบเมล็ดกาแฟนี้" };

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { data: deleted, error } = await supabase
    .from("coffee_beans")
    .delete()
    .eq("id", id)
    .select("image_path")
    .maybeSingle();
  if (error) return dbErrorState("bean-delete", error);
  if (!deleted) return { status: "error", message: "ไม่พบเมล็ดกาแฟนี้ อาจถูกลบไปแล้ว" };

  await removeImages(supabase, "beans", [deleted.image_path]);
  updateTag(CACHE_TAGS.coffeeBeans);
  refresh();
  return { status: "success" };
}

/** เปิดขาย / ปิดขาย */
export async function setBeanAvailability(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { status: "error", message: "ไม่พบเมล็ดกาแฟนี้" };
  const available = readText(formData, "available") === "true";

  const supabase = await adminClientOrNull();
  if (!supabase) return NOT_ADMIN_STATE;

  const { error } = await supabase
    .from("coffee_beans")
    .update({ is_available: available })
    .eq("id", id);
  if (error) return dbErrorState("bean-availability", error);

  updateTag(CACHE_TAGS.coffeeBeans);
  refresh();
  return { status: "success" };
}
