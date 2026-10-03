import { NextResponse } from "next/server";
import { getCart, cartCount } from "@/lib/cart/cart";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const count = cartCount(await getCart());
  return NextResponse.json({ count });
}
