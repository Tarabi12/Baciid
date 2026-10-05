/**
 * Email service abstraction.
 *
 * Events call sendMail() with a message built by one of the template helpers.
 * The transport is chosen by EMAIL_PROVIDER:
 *   - "log" (default): logs to the server console so flows work with no provider.
 *   - "resend": posts to the Resend API (set RESEND_API_KEY, EMAIL_FROM).
 * Adding another provider (SMTP, SES, Postmark) means one more branch here; no
 * caller changes. Sending is best-effort and never throws to the caller.
 */
import { site } from "@/lib/site";

export type EmailMessage = { to: string; subject: string; html: string; text?: string };

/** Resend only sends from verified domains; send.baciid.com is the verified one. */
const DEFAULT_FROM = `${site.name} <noreply@send.baciid.com>`;

export type SendResult = { ok: boolean; provider: string; id?: string; error?: string };

/**
 * Provider: EMAIL_PROVIDER if set, otherwise "resend" when a Resend key is
 * present, otherwise "log". Read at call time so env changes apply on restart.
 */
function currentProvider(): string {
  const explicit = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (explicit) return explicit;
  return process.env.RESEND_API_KEY ? "resend" : "log";
}

function currentFrom(): string {
  return process.env.EMAIL_FROM?.trim() || DEFAULT_FROM;
}

/** Current email configuration (no secrets), for the admin integrations page. */
export function emailConfig() {
  return {
    provider: currentProvider(),
    providerSource: process.env.EMAIL_PROVIDER?.trim() ? "EMAIL_PROVIDER" : "default",
    hasResendKey: Boolean(process.env.RESEND_API_KEY),
    from: currentFrom(),
  };
}

export async function sendMail(msg: EmailMessage): Promise<SendResult> {
  const provider = currentProvider();
  const FROM = currentFrom();
  try {
    if (provider === "resend") {
      if (!process.env.RESEND_API_KEY) {
        console.error("[email] EMAIL_PROVIDER=resend but RESEND_API_KEY is missing");
        return { ok: false, provider, error: "RESEND_API_KEY is not set" };
      }
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from: FROM, to: msg.to, subject: msg.subject, html: msg.html, text: msg.text }),
      });
      const body = await res.text().catch(() => "");
      if (!res.ok) {
        console.error("[email] resend error:", res.status, body);
        return { ok: false, provider, error: `Resend ${res.status}: ${body.slice(0, 300)}` };
      }
      let id: string | undefined;
      try {
        id = (JSON.parse(body) as { id?: string }).id;
      } catch {}
      return { ok: true, provider, id };
    }
    // Default provider: log only (no external send).
    console.log(`[email:${provider}] to=${msg.to} subject="${msg.subject}" (not sent — configure EMAIL_PROVIDER)`);
    return {
      ok: false,
      provider,
      error: process.env.RESEND_API_KEY
        ? `EMAIL_PROVIDER is "${provider}", so emails are only logged, not sent`
        : "RESEND_API_KEY is not set on this server, so emails are only logged, not sent",
    };
  } catch (e) {
    console.error("[email] send failed:", (e as Error).message);
    return { ok: false, provider, error: (e as Error).message };
  }
}

export function testEmail(to: string): EmailMessage {
  return {
    to,
    subject: `${site.name} email test`,
    text: `This is a test email from ${site.name}. If you received it, email delivery is working.`,
    html: layout("Email delivery is working", `<p>This is a test email from ${site.name}. If you received it, transactional email is set up correctly.</p>`),
  };
}

// --------------------------- Templates --------------------------------------

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f6f6f7;font-family:Arial,Helvetica,sans-serif;color:#111">
    <div style="max-width:560px;margin:0 auto;padding:24px">
      <div style="background:#7D00FA;border-radius:12px 12px 0 0;padding:20px 24px;color:#fff;font-size:18px;font-weight:bold">${site.name}</div>
      <div style="background:#fff;border:1px solid #eee;border-top:0;border-radius:0 0 12px 12px;padding:24px">
        <h1 style="font-size:18px;margin:0 0 12px">${title}</h1>
        ${bodyHtml}
        <p style="margin-top:24px;color:#888;font-size:12px">${site.name} · ${site.email}</p>
      </div>
    </div></body></html>`;
}

export function accountCreatedEmail(p: { to: string; name: string; password: string }): EmailMessage {
  return {
    to: p.to,
    subject: `Your ${site.name} account is ready`,
    text: `Hi ${p.name}, your account is ready. Email: ${p.to} Temporary password: ${p.password}. Sign in at ${site.url}/login and change it.`,
    html: layout("Your account is ready", `
      <p>Hi ${p.name},</p>
      <p>An account has been created for you at ${site.name}.</p>
      <p><b>Email:</b> ${p.to}<br/><b>Temporary password:</b> <code>${p.password}</code></p>
      <p><a href="${site.url}/login" style="display:inline-block;background:#7D00FA;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px">Sign in</a></p>
      <p>Please change your password after signing in.</p>`),
  };
}

export function orderPlacedEmail(p: { to: string; orderNumber: string; amount: string; method: string }): EmailMessage {
  return {
    to: p.to,
    subject: `Order ${p.orderNumber} received`,
    text: `We received your order ${p.orderNumber} for ${p.amount}. Pay via ${p.method}; we activate your service once confirmed.`,
    html: layout("We received your order", `
      <p>Thank you. Your order <b>${p.orderNumber}</b> for <b>${p.amount}</b> has been received.</p>
      <p>Please complete payment via <b>${p.method}</b>. Once we confirm it, your service is activated.</p>
      <p><a href="${site.url}/portal/invoices" style="color:#7D00FA">View your invoice</a></p>`),
  };
}

export function paymentConfirmedEmail(p: { to: string; orderNumber: string }): EmailMessage {
  return {
    to: p.to,
    subject: `Payment confirmed for ${p.orderNumber}`,
    text: `Your payment for order ${p.orderNumber} is confirmed and your service is now active.`,
    html: layout("Payment confirmed", `
      <p>Your payment for order <b>${p.orderNumber}</b> is confirmed.</p>
      <p>Your service is now <b>active</b>.</p>
      <p><a href="${site.url}/portal/services" style="color:#7D00FA">View your services</a></p>`),
  };
}

export function ticketReplyEmail(p: { to: string; ticketNumber: string; subject: string }): EmailMessage {
  return {
    to: p.to,
    subject: `Reply to your ticket ${p.ticketNumber}`,
    text: `Our team replied to your ticket ${p.ticketNumber} (${p.subject}).`,
    html: layout("We replied to your ticket", `
      <p>Our team replied to your ticket <b>${p.ticketNumber}</b> — ${p.subject}.</p>
      <p><a href="${site.url}/portal/support" style="color:#7D00FA">Open the ticket</a></p>`),
  };
}

export function contactReceivedEmail(p: { to: string; name: string }): EmailMessage {
  return {
    to: p.to,
    subject: `We received your message`,
    text: `Hi ${p.name}, thanks for contacting ${site.name}. Our team will be in touch shortly.`,
    html: layout("Thanks for reaching out", `
      <p>Hi ${p.name},</p>
      <p>Thanks for contacting ${site.name}. Our team will get back to you shortly.</p>`),
  };
}

export function newsletterWelcomeEmail(p: { to: string; unsubscribeUrl: string }): EmailMessage {
  return {
    to: p.to,
    subject: `You're subscribed to ${site.name} updates`,
    text: `Thanks for subscribing to ${site.name}. We'll send occasional updates on business technology, hosting and new services — no more than a couple of emails a month. Unsubscribe any time: ${p.unsubscribeUrl}`,
    html: layout("Thanks for subscribing", `
      <p>You're now on the ${site.name} mailing list.</p>
      <p>We'll send occasional updates on business technology, accounting and hosting, plus news about our services. No more than a couple of emails a month.</p>
      <p><a href="${site.url}/resources" style="display:inline-block;background:#7D00FA;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px">Read our latest articles</a></p>
      <p style="margin-top:20px;color:#888;font-size:12px">Didn't sign up, or changed your mind? <a href="${p.unsubscribeUrl}" style="color:#888">Unsubscribe</a>.</p>`),
  };
}
