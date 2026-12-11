import { useState } from "react";
import toast from "react-hot-toast";
import api from "@/lib/axios";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/constants";
import { ApiResponse } from "@/interfaces";
import { getErrorMessage } from "@/utils/getError";

export function useImageUpload() {
  const [uploading, setUploading] = useState(false);

  async function upload(file: File): Promise<string | null> {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Only png, jpeg, webp and gif images are allowed");
      return null;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Image must be 2 MB or smaller");
      return null;
    }
    const form = new FormData();
    form.append("file", file);
    setUploading(true);
    try {
      const { data } = await api.post<ApiResponse<{ url: string }>>("/upload", form);
      return data.data.url;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return null;
    } finally {
      setUploading(false);
    }
  }

  return { upload, uploading };
}
