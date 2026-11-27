/**
 * Uploaded images (Admin → Blog). New uploads go to Cloudflare R2 (full https://
 * URLs); older ones live in the database and are served at /media/<id>.<ext>.
 */

export const MEDIA_PREFIX = "/media/";

const EXT: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif" };

export function mediaExt(mime: string) {
  return EXT[mime] ?? "bin";
}

export function mediaUrl(id: string, mime: string) {
  return `${MEDIA_PREFIX}${id}.${mediaExt(mime)}`;
}

/** An uploaded image path like /media/clx123.webp */
export function isMediaPath(src: string) {
  return /^\/media\/[a-z0-9]{10,40}\.(webp|jpg|png|gif)$/i.test(src);
}

/** Image sources allowed in posts: our uploads or a full https:// link. */
export function isAllowedImageSrc(src: string) {
  return isMediaPath(src) || /^https:\/\/[^\s"'<>()]+$/i.test(src);
}

/** Absolute URL for an image (needed for Open Graph and structured data). */
export function absoluteImage(src: string, site: string) {
  return src.startsWith("/") ? `${site}${src}` : src;
}
