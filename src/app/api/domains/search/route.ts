import { NextResponse } from "next/server";
import { searchDomains } from "@/lib/services/domains";

export const runtime = "nodejs";

/**
 * GET /api/domains/search?q=example.com
 * Thin API layer over the domain service. Vendor logic lives behind the
 * reseller provider, never here or in the frontend.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();

  if (!query) {
    return NextResponse.json({ error: "Missing query parameter 'q'." }, { status: 400 });
  }
  if (query.length > 128) {
    return NextResponse.json({ error: "Query too long." }, { status: 400 });
  }

  try {
    const result = await searchDomains(query);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Domain search is temporarily unavailable." }, { status: 502 });
  }
}
