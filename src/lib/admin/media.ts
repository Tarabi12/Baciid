"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { canAccessAdmin } from "@/lib/auth/roles";
import { randomBytes } from "node:crypto";
import { mediaExt, mediaUrl } from "@/lib/media";
import { putR2Object, r2Config } from "@/lib/r2";

export type UploadResult = { url?: string; error?: string; width?: number | null; height?: number | null };

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_WIDTH = 1920;

/** Detect the real image type from the file's first bytes (never trust the browser's label). */
function sniff(b: Buffer): "image/jpeg" | "image/png" | "image/gif" | "image/webp" | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b.toString("ascii", 1, 4) === "PNG") return "image/png";
  if (b.toString("ascii", 0, 4) === "GIF8") return "image/gif";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

/**
 * Upload one image from the admin. Photos are auto-rotated, resized to at most
 * 1920px wide and converted to WebP so pages stay fast. GIFs are kept as-is.
 */
export async function uploadImageAction(formData: FormData): Promise<UploadResult> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return { error: "Not allowed." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image to upload." };
  if (file.size > MAX_BYTES) return { error: "That image is larger than 10 MB. Please use a smaller one." };

  const input = Buffer.from(await file.arrayBuffer());
  const kind = sniff(input);
  if (!kind) return { error: "Only JPG, PNG, WebP or GIF images can be uploaded." };

  let data: Buffer = input;
  let mime: string = kind;
  let width: number | null = null;
  let height: number | null = null;

  if (kind !== "image/gif") {
    try {
      const sharp = (await import("sharp")).default;
      const out = await sharp(input, { failOn: "error" })
        .rotate()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
      data = out.data;
      mime = "image/webp";
      width = out.info.width;
      height = out.info.height;
    } catch {
      // Image processing unavailable or failed: store the original file.
      data = input;
      mime = kind;
    }
  }

  // Cloudflare R2 when configured; otherwise the database.
  if (r2Config().ready) {
    const now = new Date();
    const key = `blog/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomBytes(10).toString("hex")}.${mediaExt(mime)}`;
    try {
      const url = await putR2Object(key, data, mime);
      return { url, width, height };
    } catch (err) {
      console.error("[media] R2 upload failed:", err instanceof Error ? err.message : err);
      return { error: "The image couldn't be saved to storage. Please try again." };
    }
  }

  const name = (file.name || "image").replace(/[^\w.\- ]+/g, "").slice(0, 120) || "image";
  const row = await db.mediaFile.create({
    data: { name, mime, size: data.length, width, height, data, uploadedBy: session.user.id ?? null },
    select: { id: true, mime: true },
  });
  return { url: mediaUrl(row.id, row.mime), width, height };
}
