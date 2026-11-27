"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { uploadImageAction } from "@/lib/admin/media";
import { isAllowedImageSrc } from "@/lib/media";
import { prepareImage } from "@/lib/prepare-image";
import { cn } from "@/lib/utils";

/** Cover image picker: drag & drop or browse to upload, or paste a link. Posts the value as "coverImage". */
export function CoverUpload({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const [showLink, setShowLink] = useState(Boolean(value) && !value.startsWith("/media/"));

  async function upload(file: File) {
    setError("");
    setBusy(true);
    const fd = new FormData();
    fd.append("file", await prepareImage(file));
    const res = await uploadImageAction(fd).catch(() => ({ error: "Upload failed. Check your connection and try again.", url: undefined }));
    setBusy(false);
    if (res.url) onChange(res.url);
    else setError(res.error ?? "Upload failed.");
  }

  function pick(files: FileList | null | undefined) {
    const f = files?.[0];
    if (f) upload(f);
  }

  const valid = value && isAllowedImageSrc(value);

  return (
    <div className="space-y-3">
      <input type="hidden" name="coverImage" value={value} />
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          pick(e.target.files);
          e.target.value = "";
        }}
      />

      {valid ? (
        <div className="group relative overflow-hidden rounded-md border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Cover preview" className="aspect-[16/9] w-full object-cover" />
          {busy && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
              <Loader2 className="size-6 animate-spin" />
            </div>
          )}
          <div className="flex gap-2 border-t border-border bg-surface p-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInput.current?.click()}
              className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-border text-[13px] font-medium text-foreground hover:bg-surface-muted disabled:opacity-60"
            >
              <RefreshCw className="size-3.5" /> Replace
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onChange("")}
              className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-border text-[13px] font-medium text-red-600 hover:bg-red-500/[0.06] disabled:opacity-60 dark:text-red-400"
            >
              <Trash2 className="size-3.5" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => fileInput.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            pick(e.dataTransfer.files);
          }}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-7 text-center transition-colors",
            over ? "border-plum-600 bg-plum-600/[0.06]" : "border-border hover:border-plum-600/60 hover:bg-surface-muted",
          )}
        >
          {busy ? <Loader2 className="size-7 animate-spin text-plum-600" /> : over ? <UploadCloud className="size-7 text-plum-600" /> : <ImagePlus className="size-7 text-muted-foreground" />}
          <span className="text-[13px] font-medium text-foreground">{busy ? "Uploading…" : "Upload a cover image"}</span>
          <span className="text-[12px] text-muted-foreground">Drag & drop or click · JPG, PNG, WebP · max 10 MB</span>
          <span className="text-[12px] text-muted-foreground">Best size: 1600 × 900</span>
        </button>
      )}

      {error && <p className="text-[13px] text-red-600 dark:text-red-400">{error}</p>}

      {showLink ? (
        <label className="block text-[13px] font-medium text-foreground">
          Image link
          <input
            value={value.startsWith("/media/") ? "" : value}
            onChange={(e) => onChange(e.target.value.trim())}
            placeholder="https://…/image.jpg"
            className="mt-1.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
          />
        </label>
      ) : (
        <button type="button" onClick={() => setShowLink(true)} className="text-[12px] text-muted-foreground underline underline-offset-2 hover:text-foreground">
          Or use an image link instead
        </button>
      )}
      <p className="text-[12px] text-muted-foreground">No image? The branded cover is used.</p>
    </div>
  );
}
