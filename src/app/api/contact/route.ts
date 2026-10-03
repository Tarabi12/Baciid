import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendMail, contactReceivedEmail } from "@/lib/email";

export const runtime = "nodejs";

type ContactPayload = {
  name?: string;
  company?: string;
  email?: string;
  phone?: string;
  service?: string;
  message?: string;
  /** Honeypot, must be empty. */
  website?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/contact
 * Validates and accepts a contact inquiry. Persisting to PostgreSQL
 * (ContactInquiry) and sending notifications are wired here later; today it
 * validates and acknowledges so the frontend flow is complete.
 */
export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: silently accept bots without doing anything.
  if (body.website) {
    return NextResponse.json({ ok: true });
  }

  const errors: Record<string, string> = {};
  if (!body.name?.trim()) errors.name = "Name is required.";
  if (!body.email?.trim() || !EMAIL_RE.test(body.email)) errors.email = "A valid email is required.";
  if (!body.message?.trim() || body.message.trim().length < 10)
    errors.message = "Please include a short message.";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Validation failed.", fields: errors }, { status: 422 });
  }

  try {
    await db.contactInquiry.create({
      data: {
        name: body.name!.trim(),
        company: body.company?.trim() || null,
        email: body.email!.trim().toLowerCase(),
        phone: body.phone?.trim() || null,
        service: body.service?.trim() || null,
        message: body.message!.trim(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong on our side. Please try again shortly." },
      { status: 500 },
    );
  }

  // Best-effort acknowledgement email (no-op unless a provider is configured).
  await sendMail(contactReceivedEmail({ to: body.email!.trim().toLowerCase(), name: body.name!.trim() }));

  return NextResponse.json({
    ok: true,
    message: "Thank you, your message has been received. We'll be in touch shortly.",
  });
}
