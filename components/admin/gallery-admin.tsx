import Image from "next/image";

import { AdminHomeNav } from "@/components/admin/admin-home-nav";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { GalleryAddForm, GalleryItemForm } from "@/components/admin/gallery-forms";
import { FormMessage } from "@/components/auth/form-message";
import { deleteGalleryImage } from "@/lib/admin/home-actions";
import { getAdminGallery } from "@/lib/admin/queries";
import { publicImageUrl } from "@/lib/storage";
import type { GalleryImageRow } from "@/lib/supabase/database.types";

const BACK = { href: "/admin", label: "หลังร้าน" };

export async function GalleryAdmin() {
  let images: GalleryImageRow[];
  try {
    images = await getAdminGallery();
  } catch (error) {
    console.error(error);
    return (
      <>
        <AdminPageHeader title="จัดการหน้าแรก" back={BACK} />
        <AdminHomeNav current="/admin/home/gallery" />
        <div className="page-shell pb-16">
          <FormMessage tone="error">โหลดรูปบรรยากาศไม่สำเร็จ กรุณารีเฟรชหน้านี้อีกครั้ง</FormMessage>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="จัดการหน้าแรก"
        description="รูปบรรยากาศแสดงในส่วน “มุมโปรดที่ลูกค้าชอบมานั่ง” ถ้ายังไม่มีรูป หน้าแรกจะใช้ภาพวาดแทน"
        back={BACK}
      />
      <AdminHomeNav current="/admin/home/gallery" />
      <div className="page-shell max-w-3xl space-y-8 pb-16">
        <GalleryAddForm />

        <section aria-labelledby="gallery-list-title">
          <h2 id="gallery-list-title" className="font-heading text-xl font-extrabold">
            รูปที่มีอยู่ ({images.length})
          </h2>
          {images.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-dashed bg-card px-5 py-8 text-center text-muted-foreground">
              ยังไม่มีรูป ตอนนี้หน้าแรกแสดงภาพวาดอยู่
            </p>
          ) : (
            <ul className="mt-3 divide-y rounded-2xl border bg-card">
              {images.map((image) => {
                const url = publicImageUrl("gallery", image.image_path);
                return (
                  <li key={image.id} className="flex flex-col gap-4 p-4 sm:flex-row">
                    <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-md bg-muted sm:w-40">
                      {url ? (
                        <Image src={url} alt={image.caption} fill sizes="(min-width: 640px) 216px, 100vw" className="object-cover" />
                      ) : null}
                    </div>
                    <GalleryItemForm id={image.id} caption={image.caption} sortOrder={image.sort_order} />
                    <div className="sm:self-end">
                      <DeleteDialog
                        id={image.id}
                        name={image.caption}
                        action={deleteGalleryImage}
                        description="ลบแล้วกู้คืนไม่ได้ และไฟล์รูปจะถูกลบด้วย"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
