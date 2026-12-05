/**
 * Website form submissions ("inquiries"). Both public forms store a
 * ContactInquiry row and tell the team by email:
 *   - "contact": the contact form at /contact      (POST /api/contact)
 *   - "demo":    the demo request form at /request-demo (requestDemoAction)
 * They are listed in Admin → Inquiries, one tab per form.
 */
import { sendMail, inquiryNotifyEmail } from "@/lib/email";
import { ADMIN_URL } from "@/lib/hosts";
import { site } from "@/lib/site";

export type InquirySource = "contact" | "demo";

export const INQUIRY_SOURCES: { key: InquirySource; label: string; page: string }[] = [
  { key: "contact", label: "Contact form", page: "/contact" },
  { key: "demo", label: "Demo requests", page: "/request-demo" },
];

/** Absolute link to the inquiry's tab in the admin (works from an email). */
export function inquiryAdminUrl(source: InquirySource): string {
  const path = `/inquiries?form=${source}`;
  return ADMIN_URL ? new URL(path, ADMIN_URL.origin).toString() : `${site.url.replace(/\/$/, "")}/admin${path}`;
}

/** Email the team about a new inquiry. Best effort: never throws. */
export async function notifyTeamOfInquiry(x: {
  source: InquirySource;
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  service?: string | null;
  message: string;
}): Promise<void> {
  await sendMail(
    inquiryNotifyEmail({
      ...x,
      to: process.env.CONTACT_NOTIFY_EMAIL || site.email,
      reviewUrl: inquiryAdminUrl(x.source),
    }),
  ).catch(() => {});
}
