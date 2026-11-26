import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

/**
 * GET  /api/blog/likes?postId=…&visitor=…  -> { count, liked }
 * POST /api/blog/likes { postId, visitor } -> toggles the like, returns { count, liked }
 * "visitor" is a random id the browser keeps in localStorage; no personal data.
 */
const ID_RE = /^[A-Za-z0-9_-]{6,80}$/;
const VISITOR_RE = /^[a-z0-9-]{16,64}$/;

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, number[]>();

function limited(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5_000) hits.clear();
  return list.length > MAX_PER_WINDOW;
}

async function state(postId: string, visitor: string | null) {
  const [count, mine] = await Promise.all([
    db.blogLike.count({ where: { postId } }),
    visitor ? db.blogLike.findUnique({ where: { postId_visitor: { postId, visitor } }, select: { id: true } }) : null,
  ]);
  return { count, liked: Boolean(mine) };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const postId = url.searchParams.get("postId") ?? "";
  const visitor = url.searchParams.get("visitor");
  if (!ID_RE.test(postId)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  try {
    return NextResponse.json(await state(postId, visitor && VISITOR_RE.test(visitor) ? visitor : null), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ count: 0, liked: false });
  }
}

export async function POST(req: Request) {
  if (limited(req)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  let body: { postId?: unknown; visitor?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const postId = typeof body.postId === "string" ? body.postId : "";
  const visitor = typeof body.visitor === "string" ? body.visitor : "";
  if (!ID_RE.test(postId) || !VISITOR_RE.test(visitor)) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  try {
    const post = await db.blogPost.findFirst({ where: { id: postId, status: "PUBLISHED" }, select: { id: true } });
    if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const existing = await db.blogLike.findUnique({ where: { postId_visitor: { postId, visitor } }, select: { id: true } });
    if (existing) await db.blogLike.delete({ where: { id: existing.id } });
    else await db.blogLike.create({ data: { postId, visitor } }).catch(() => null); // double click: already liked
    return NextResponse.json(await state(postId, visitor));
  } catch {
    return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  }
}
