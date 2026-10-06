// Download a file from the customer's own hosting (client-area file manager).
import { Readable } from "stream";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { downloadFile, FtpLockedError, safePath } from "@/lib/twentyi/ftp";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return new Response("Sign in required", { status: 401 });

  const url = new URL(req.url);
  const serviceId = url.searchParams.get("service") ?? "";
  const file = safePath(url.searchParams.get("path"));

  const service = await db.customerService.findFirst({
    where: { id: serviceId, type: "HOSTING", status: "ACTIVE", account: { userId: session.user.id } },
    select: { hostingProduct: { select: { providerReference: true } } },
  });
  const packageId = service?.hostingProduct?.providerReference;
  if (!packageId) return new Response("Not found", { status: 404 });

  try {
    const stream = await downloadFile(packageId, file);
    const name = file.split("/").pop() || "download";
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      headers: {
        "content-type": "application/octet-stream",
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    return new Response(e instanceof FtpLockedError ? "File access isn't enabled for this hosting yet." : "Download failed", { status: 502 });
  }
}
