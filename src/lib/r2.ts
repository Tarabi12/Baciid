import { AwsClient } from "aws4fetch";

/**
 * Cloudflare R2 storage for uploaded images. Configured with these env vars:
 *   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET,
 *   R2_PUBLIC_URL (the bucket's public domain, e.g. https://media.baciid.com)
 * When any is missing, uploads fall back to the database (/media/...).
 */
export function r2Config() {
  const accountId = process.env.R2_ACCOUNT_ID?.trim() ?? "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() ?? "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() ?? "";
  const bucket = process.env.R2_BUCKET?.trim() ?? "";
  const publicUrl = (process.env.R2_PUBLIC_URL?.trim() ?? "").replace(/\/+$/, "");
  const ready = Boolean(accountId && accessKeyId && secretAccessKey && bucket && /^https:\/\//.test(publicUrl));
  return { ready, accountId, accessKeyId, secretAccessKey, bucket, publicUrl };
}

/** Upload one object to R2 and return its public URL. Throws on failure. */
export async function putR2Object(key: string, body: Uint8Array, contentType: string): Promise<string> {
  const cfg = r2Config();
  if (!cfg.ready) throw new Error("R2 is not configured.");

  const client = new AwsClient({
    accessKeyId: cfg.accessKeyId,
    secretAccessKey: cfg.secretAccessKey,
    service: "s3",
    region: "auto",
  });
  const endpoint = `https://${cfg.accountId}.r2.cloudflarestorage.com/${cfg.bucket}/${key}`;
  const bytes = new Uint8Array(body);
  const signed = await client.sign(endpoint, {
    method: "PUT",
    body: bytes,
    headers: {
      "Content-Type": contentType,
      // Keys are unique per upload, so the file never changes.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
  // Send the raw bytes, not the signed Request object: Next.js rebuilds Request
  // inputs with a streamed body, which drops Content-Length and R2 rejects it (411).
  const res = await fetch(signed.url, {
    method: "PUT",
    headers: signed.headers,
    body: bytes,
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    throw new Error(`R2 upload failed (${res.status}): ${detail}`);
  }
  return `${cfg.publicUrl}/${key}`;
}
