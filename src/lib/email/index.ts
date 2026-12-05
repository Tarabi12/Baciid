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
import type { EmailMessage } from "./templates";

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
        // Replies go to the real inbox (the sender address is send-only).
        body: JSON.stringify({ from: FROM, reply_to: msg.replyTo || site.email, to: msg.to, subject: msg.subject, html: msg.html, text: msg.text, ...(msg.headers ? { headers: msg.headers } : {}) }),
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

// Templates live in ./templates (branded layout in ./layout).
export * from "./templates";
