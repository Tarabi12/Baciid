import { NextResponse } from "next/server";
import { lookupWhois, normalizeDomain, WhoisError } from "@/lib/whois";

export const runtime = "nodejs";

// A small per-visitor limit so the page can't be used as a free WHOIS proxy.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 15;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

/** GET /api/domains/whois?domain=example.com: registration details for a domain. */
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("domain") ?? "";
  const domain = normalizeDomain(raw.slice(0, 300));
  if (!domain) {
    return NextResponse.json({ error: "Enter a full domain name, like example.com." }, { status: 400 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (limited(ip)) {
    return NextResponse.json({ error: "Too many lookups. Please wait a minute and try again." }, { status: 429 });
  }

  try {
    const result = await lookupWhois(domain);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const message = e instanceof WhoisError ? e.message : "WHOIS lookup is temporarily unavailable.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
