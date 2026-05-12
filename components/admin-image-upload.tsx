"use client";

import { useState, useTransition } from "react";
import { uploadProductImageAction } from "@/app/admin/storage-actions";

export function AdminImageUpload() {
  const [isPending, startTransition] = useTransition();
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="card p-6">
      <div>
        <h3 className="text-lg font-bold">رفع صورة إلى Supabase Storage</h3>
        <p className="mt-2 text-sm leading-7 text-slate-500">
          ارفع الصورة هنا، وبعد الرفع سيظهر لك الرابط الجاهز للاستخدام داخل المنتج.
        </p>
      </div>

      <form
        action={(formData) => {
          setError("");
          setUploadedUrl("");

          startTransition(async () => {
            try {
              const result = await uploadProductImageAction(formData);
              setUploadedUrl(result.publicUrl);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Upload failed");
            }
          });
        }}
        className="mt-5 grid gap-3"
      >
        <input name="image" type="file" accept="image/*" required className="field file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-brand-700" />
        <button type="submit" disabled={isPending} className="btn-primary w-fit">
          {isPending ? "جاري الرفع..." : "رفع الصورة"}
        </button>
      </form>

      {uploadedUrl ? (
        <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-4">
          <div className="text-sm font-semibold text-green-800">تم رفع الصورة بنجاح</div>
          <div className="mt-2 break-all text-sm text-green-700">{uploadedUrl}</div>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
