/**
 * Shrink a photo in the browser before uploading: at most 1920px wide, saved as
 * WebP (JPEG where the browser can't write WebP). Phone photos drop from several
 * MB to a few hundred KB, so uploads are quick even on slow connections.
 * GIFs, and anything the browser can't decode, are returned unchanged.
 */
const MAX_WIDTH = 1920;

export async function prepareImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || typeof createImageBitmap !== "function") return file;

  let bitmap: ImageBitmap;
  try {
    // Applies the photo's EXIF rotation, so portrait shots stay upright.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file;
  }

  const scale = Math.min(1, MAX_WIDTH / bitmap.width);
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const toBlob = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  let blob = await toBlob("image/webp", 0.82);
  // Browsers that can't write WebP hand back a PNG instead; use JPEG for photos.
  if (!blob || blob.type !== "image/webp") {
    if (file.type === "image/png") return file; // keep transparency
    blob = await toBlob("image/jpeg", 0.85);
  }
  if (!blob || blob.size >= file.size) return file;

  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const base = (file.name || "image").replace(/\.[^.]+$/, "");
  return new File([blob], `${base}.${ext}`, { type: blob.type });
}
