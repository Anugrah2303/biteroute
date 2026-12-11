import { ChangeEvent, useRef } from "react";
import { useImageUpload } from "@/hooks/useImageUpload";

interface ImageUploaderProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  round?: boolean;
}

export default function ImageUploader({ label = "Image", value, onChange, round }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { upload, uploading } = useImageUpload();

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const url = await upload(file);
    if (url) onChange(url);
  }

  return (
    <div className="text-sm">
      <span className="mb-1 block font-medium text-stone-700">{label}</span>
      <div className="flex items-center gap-4">
        <div
          className={`flex h-20 w-20 items-center justify-center overflow-hidden border border-dashed border-stone-300 bg-stone-100 text-xs text-stone-400 ${round ? "rounded-full" : "rounded-lg"}`}
        >
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : "No image"}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium hover:bg-stone-100 disabled:opacity-60"
          >
            {uploading ? "Uploading..." : value ? "Replace" : "Upload"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              Remove
            </button>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={handleFile} />
      </div>
    </div>
  );
}
