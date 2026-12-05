// One-click unsubscribe (RFC 8058) for the List-Unsubscribe header on newsletter
// email. Mail clients (Gmail's "Unsubscribe" button) POST here with the token;
// a person opening the link in a browser is sent to the unsubscribe page.
import { db } from "@/lib/db";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

function tokenOf(req: Request): string {
  return (new URL(req.url).searchParams.get("token") ?? "").trim();
}

export async function POST(req: Request) {
  const token = tokenOf(req);
  if (token) {
    await db.newsletterSubscriber
      .updateMany({ where: { token, subscribed: true }, data: { subscribed: false, unsubscribedAt: new Date() } })
      .catch((e) => console.error("[newsletter] one-click unsubscribe failed:", (e as Error).message));
  }
  // Always 200: the client only needs to know the request was received.
  return new Response("Unsubscribed", { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } });
}

export function GET(req: Request) {
  const token = tokenOf(req);
  const to = new URL("/newsletter/unsubscribe", site.url);
  if (token) to.searchParams.set("token", token);
  return Response.redirect(to.toString(), 303);
}
