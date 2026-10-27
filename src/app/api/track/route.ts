import { createHash } from "crypto";
import { db } from "@/lib/db";

export const runtime = "nodejs";

/**
 * POST /api/track: one page view on the public website, sent by <PageTracker/>.
 *
 * Privacy: the IP address is never stored. It is hashed with the browser, the
 * day and a server secret into `visitor`, which only says "same visitor today".
 * The country comes from Cloudflare's CF-IPCountry header.
 */

const BOT_RE = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|curl|wget|python|axios|node-fetch|go-http|facebookexternalhit|whatsapp|telegram/i;

function deviceOf(ua: string) {
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return "Tablet";
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return "Mobile";
  return "Desktop";
}

function browserOf(ua: string) {
  if (/Edg\//.test(ua)) return "Edge";
  if (/OPR\/|Opera/.test(ua)) return "Opera";
  if (/SamsungBrowser/.test(ua)) return "Samsung";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Chrome\//.test(ua)) return "Chrome";
  if (/Safari\//.test(ua)) return "Safari";
  return "Other";
}

/** Referring site's host, or null for direct visits and our own pages. */
function referrerHost(raw: unknown) {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const host = new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
    if (host === "baciid.com" || host.endsWith(".baciid.com") || host === "localhost") return null;
    return host.slice(0, 100);
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOT_RE.test(ua)) return new Response(null, { status: 204 });

  let body: { p?: unknown; r?: unknown; s?: unknown };
  try {
    const text = await request.text();
    if (text.length > 2000) return new Response(null, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }

  const path = typeof body.p === "string" ? body.p.split("?")[0].slice(0, 200) : "";
  if (!path.startsWith("/") || path.startsWith("/api") || path.startsWith("/portal") || path.startsWith("/admin")) {
    return new Response(null, { status: 204 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ||
    "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256")
    .update(`${day}|${ip}|${ua}|${process.env.AUTH_SECRET ?? ""}`)
    .digest("hex")
    .slice(0, 20);

  const cc = (request.headers.get("cf-ipcountry") ?? "").toUpperCase();
  const country = /^[A-Z]{2}$/.test(cc) && cc !== "XX" && cc !== "T1" ? cc : null;
  const source = typeof body.s === "string" && body.s ? body.s.toLowerCase().slice(0, 60) : null;

  try {
    await db.pageView.create({
      data: { path, visitor, country, referrer: referrerHost(body.r), source, device: deviceOf(ua), browser: browserOf(ua) },
    });
    // Keep about 13 months of history.
    if (Math.random() < 0.01) {
      await db.pageView.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 400 * 86_400_000) } } });
    }
  } catch {
    // Analytics must never break the site.
  }
  return new Response(null, { status: 204 });
}
