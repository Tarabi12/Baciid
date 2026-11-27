// Copy images stored in the database (/media/<id>.<ext>) to Cloudflare R2 and
// point blog posts at the new R2 URLs. Safe to run more than once.
// Usage:  node --env-file=.env scripts/media-to-r2.mjs [--dry-run]
// The database rows are kept, so old /media links keep working.
import { PrismaClient } from "@prisma/client";
import { AwsClient } from "aws4fetch";

const EXT = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif" };
const dryRun = process.argv.includes("--dry-run");

const env = (k) => (process.env[k] || "").trim();
const cfg = {
  accountId: env("R2_ACCOUNT_ID"),
  accessKeyId: env("R2_ACCESS_KEY_ID"),
  secretAccessKey: env("R2_SECRET_ACCESS_KEY"),
  bucket: env("R2_BUCKET"),
  publicUrl: env("R2_PUBLIC_URL").replace(/\/+$/, ""),
};

const prisma = new PrismaClient();

async function main() {
  const missing = Object.entries(cfg).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) throw new Error(`R2 is not configured (missing: ${missing.join(", ")}).`);

  const client = new AwsClient({ accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey, service: "s3", region: "auto" });
  const files = await prisma.mediaFile.findMany({ select: { id: true, mime: true, size: true } });
  console.log(`${files.length} image(s) in the database${dryRun ? " (dry run)" : ""}`);

  for (const f of files) {
    const ext = EXT[f.mime] ?? "bin";
    const oldPath = `/media/${f.id}.${ext}`;
    const key = `blog/legacy/${f.id}.${ext}`;
    const newUrl = `${cfg.publicUrl}/${key}`;

    const posts = await prisma.blogPost.findMany({
      where: { OR: [{ coverImage: oldPath }, { body: { contains: oldPath } }] },
      select: { id: true, slug: true, coverImage: true, body: true },
    });

    if (!dryRun) {
      const row = await prisma.mediaFile.findUnique({ where: { id: f.id }, select: { data: true } });
      const body = new Uint8Array(row.data);
      const res = await client.fetch(`https://${cfg.accountId}.r2.cloudflarestorage.com/${cfg.bucket}/${key}`, {
        method: "PUT",
        body,
        headers: { "Content-Type": f.mime, "Cache-Control": "public, max-age=31536000, immutable" },
      });
      if (!res.ok) throw new Error(`Upload of ${oldPath} failed (${res.status}): ${(await res.text()).slice(0, 200)}`);

      for (const p of posts) {
        await prisma.blogPost.update({
          where: { id: p.id },
          data: {
            coverImage: p.coverImage === oldPath ? newUrl : p.coverImage,
            body: p.body.split(oldPath).join(newUrl),
          },
        });
      }
    }
    console.log(`${oldPath} -> ${newUrl}  (${Math.round(f.size / 1024)} KB, used in: ${posts.map((p) => p.slug).join(", ") || "nothing"})`);
  }
  console.log(dryRun ? "Dry run finished. Nothing was changed." : "Done.");
}

main()
  .catch((e) => {
    console.error("ERROR:", e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
