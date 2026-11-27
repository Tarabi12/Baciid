import { db } from "@/lib/db";

/** Serves images uploaded in the admin: /media/<id>.<ext>. They never change, so they cache forever. */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const m = /^([a-z0-9]{10,40})\.(webp|jpg|png|gif)$/i.exec(file);
  if (!m) return new Response("Not found", { status: 404 });

  const row = await db.mediaFile.findUnique({ where: { id: m[1] }, select: { data: true, mime: true } }).catch(() => null);
  if (!row) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(row.data), {
    headers: {
      "Content-Type": row.mime,
      "Content-Length": String(row.data.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
