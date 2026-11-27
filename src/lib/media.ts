/** Uploaded images (Admin → Blog), stored in the database and served at /media/<id>.<ext>. */

export const MEDIA_PREFIX = "/media/";

const EXT: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif" };

export function mediaUrl(id: string, mime: string) {
  return `${MEDIA_PREFIX}${id}.${EXT[mime] ?? "bin"}`;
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
