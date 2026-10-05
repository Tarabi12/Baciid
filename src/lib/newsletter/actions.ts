"use server";

import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { sendMail, newsletterWelcomeEmail } from "@/lib/email";

export type SubscribeState = { ok?: boolean; message?: string; error?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function subscribeAction(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  // Honeypot: real visitors never fill this hidden field.
  if (String(formData.get("company_site") ?? "")) return { ok: true, message: "Thanks — you're subscribed." };

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return { error: "Enter a valid email address." };

  const existing = await db.newsletterSubscriber.findUnique({ where: { email }, select: { subscribed: true } });
  if (existing?.subscribed) return { ok: true, message: "You're already subscribed. Thanks!" };

  const sub = existing
    ? await db.newsletterSubscriber.update({
        where: { email },
        data: { subscribed: true, unsubscribedAt: null, source: "footer" },
        select: { token: true },
      })
    : await db.newsletterSubscriber.create({ data: { email, source: "footer" }, select: { token: true } });

  await sendMail(newsletterWelcomeEmail({ to: email, unsubscribeUrl: `${site.url}/newsletter/unsubscribe?token=${sub.token}` }));

  return { ok: true, message: "Thanks — you're subscribed. Check your inbox for a welcome email." };
}
