import { NextResponse } from "next/server";
import { getHostingPlans } from "@/lib/services/hosting";

export const runtime = "nodejs";

/** GET /api/hosting/packages, hosting plans from the service layer. */
export async function GET() {
  try {
    const plans = await getHostingPlans();
    return NextResponse.json({ plans });
  } catch {
    return NextResponse.json({ error: "Unable to load hosting packages." }, { status: 502 });
  }
}
