"use server";

import { uploadProductImageToSupabase } from "@/lib/supabase-storage";

export async function uploadProductImageAction(formData: FormData) {
  const fileEntry = formData.get("image");

  if (!(fileEntry instanceof File)) {
    throw new Error("No file was uploaded");
  }

  if (!fileEntry.size) {
    throw new Error("Uploaded file is empty");
  }

  const result = await uploadProductImageToSupabase(fileEntry);

  return {
    success: true,
    publicUrl: result.publicUrl,
    path: result.path
  };
}
