"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ACCEPTED_IMAGE_TYPES,
  discardUploadedImage,
  uploadShopImage,
} from "@/lib/admin/image-upload";
import type { ImageBucket } from "@/lib/storage";

type ImageUploadFieldProps = {
  bucket: ImageBucket;
  /** ชื่อช่องที่ส่งไปกับฟอร์ม (เก็บ path ของรูป) */
  name: string;
  label: string;
  /** รูปที่บันทึกไว้แล้ว (ตอนแก้ไข) */
  initialPath: string | null;
  initialUrl: string | null;
  error?: string;
  /** แจ้งฟอร์มว่ากำลังอัปโหลด (จะได้ปิดปุ่มบันทึกไว้ก่อน) */
  onUploadingChange?: (uploading: boolean) => void;
};

/**
 * เลือกรูป → ย่อในเครื่อง → อัปโหลด → แสดงตัวอย่าง
 * path ของรูปจะถูกส่งไปกับฟอร์มผ่านช่องซ่อน และบันทึกจริงเมื่อกด "บันทึก"
 */
export function ImageUploadField({
  bucket,
  name,
  label,
  initialPath,
  initialUrl,
  error,
  onUploadingChange,
}: ImageUploadFieldProps) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const fileInput = useRef<HTMLInputElement>(null);

  const [path, setPath] = useState<string | null>(initialPath);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialUrl);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  // รูปที่อัปโหลดในหน้านี้แต่ยังไม่ได้บันทึก ถ้าเปลี่ยนรูปอีกจะลบทิ้งให้
  const [unsavedPath, setUnsavedPath] = useState<string | null>(null);

  // คืนหน่วยความจำของรูปตัวอย่างที่สร้างจากไฟล์ในเครื่อง
  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function setBusy(value: boolean) {
    setUploading(value);
    onUploadingChange?.(value);
  }

  async function handleFile(file: File) {
    setUploadError(null);
    setBusy(true);
    try {
      const newPath = await uploadShopImage(bucket, file);
      if (unsavedPath) void discardUploadedImage(bucket, unsavedPath);
      setPath(newPath);
      setUnsavedPath(newPath);
      setPreviewUrl(URL.createObjectURL(file));
    } catch (uploadFailure) {
      setUploadError(
        uploadFailure instanceof Error ? uploadFailure.message : "อัปโหลดรูปไม่สำเร็จ",
      );
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function removeImage() {
    if (unsavedPath) void discardUploadedImage(bucket, unsavedPath);
    setUnsavedPath(null);
    setPath(null);
    setPreviewUrl(null);
    setUploadError(null);
  }

  const shownError = uploadError ?? error;
  const describedBy = [hintId, shownError ? errorId : null].filter(Boolean).join(" ");

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-md border bg-secondary">
          {previewUrl ? (
            <Image src={previewUrl} alt="ตัวอย่างรูปที่เลือก" fill sizes="96px" unoptimized className="object-cover" />
          ) : (
            <span aria-hidden="true" className="grid size-full place-items-center text-muted-foreground">
              <ImagePlus className="size-8" />
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 px-4"
            disabled={uploading}
            aria-describedby={describedBy}
            onClick={() => fileInput.current?.click()}
          >
            {uploading ? "กำลังอัปโหลด…" : previewUrl ? "เปลี่ยนรูป" : "เลือกรูป"}
          </Button>
          {previewUrl && !uploading ? (
            <Button type="button" variant="ghost" className="h-11 px-4" onClick={removeImage}>
              เอารูปออก
            </Button>
          ) : null}
        </div>
      </div>

      <input
        ref={fileInput}
        id={inputId}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      <input type="hidden" name={name} value={path ?? ""} />

      <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
        ไฟล์ JPG, PNG หรือ WebP ระบบจะย่อรูปให้อัตโนมัติ รูปจะเปลี่ยนจริงเมื่อกด “บันทึก”
      </p>
      {uploading ? (
        <p role="status" className="text-sm text-muted-foreground">
          กำลังย่อและอัปโหลดรูป…
        </p>
      ) : null}
      {shownError ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {shownError}
        </p>
      ) : null}
    </div>
  );
}
