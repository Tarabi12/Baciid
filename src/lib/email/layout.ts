/**
 * Branded HTML email layout.
 *
 * Table-based with inline styles so it renders the same in Gmail, Outlook,
 * Apple Mail and mobile clients. A plain white card on a light page: the
 * colour Baciid logo (PNG, since email clients block SVG) at the top, the
 * message, one button, a short sign-off, and a quiet footer. If images are
 * blocked, the logo's alt text reads as the company name in the same place.
 */
import { site } from "@/lib/site";
import { PORTAL_URL } from "@/lib/hosts";

/** Public base for images in emails. Always the live site, so local test sends render too. */
const ASSET_BASE = (process.env.EMAIL_ASSET_URL || "https://baciid.com").replace(/\/$/, "");
const LOGO_URL = `${ASSET_BASE}/email/baciid-logo-color.png`;
/** The logo PNG is 480 × 177; shown at 36px tall. */
const LOGO_H = 36;
const LOGO_W = Math.round((480 / 177) * LOGO_H);

const C = {
  page: "#f5f5f7",
  card: "#ffffff",
  border: "#e7e5ec",
  accent: "#7d00fa",
  ink: "#16141a",
  body: "#3d3b42",
  muted: "#77737f",
  faint: "#a19ea8",
  line: "#eeedf1",
  soft: "#f8f8fa",
};

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Link into the client area (account.baciid.com in production). */
export function portalLink(path = "/"): string {
  if (PORTAL_URL) return new URL(path, PORTAL_URL.origin).toString();
  return `${site.url.replace(/\/$/, "")}/portal${path === "/" ? "" : path}`;
}

export function siteLink(path = "/"): string {
  return new URL(path, ASSET_BASE).toString();
}

export type EmailContent = {
  /** Hidden inbox preview line. */
  preheader: string;
  title: string;
  /** Main copy, already-safe HTML (paragraphs). */
  body: string;
  /** Optional key/value summary (order number, amount…). Values are escaped. */
  details?: [string, string][];
  cta?: { label: string; href: string };
  /** Copy after the button, already-safe HTML. */
  after?: string;
  /** Small print at the very bottom (why they got this). */
  footnote?: string;
};

export function p(text: string): string {
  return `<p style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.65;color:${C.body}">${text}</p>`;
}

function detailsTable(rows: [string, string][]): string {
  const tr = rows
    .map(
      ([k, v], i) => `
      <tr>
        <td style="padding:11px 16px;font-family:${FONT};font-size:13px;color:${C.muted};${i ? `border-top:1px solid ${C.line};` : ""}">${esc(k)}</td>
        <td align="right" style="padding:11px 16px;font-family:${FONT};font-size:14px;font-weight:600;color:${C.ink};${i ? `border-top:1px solid ${C.line};` : ""}">${esc(v)}</td>
      </tr>`,
    )
    .join("");
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 24px;border:1px solid ${C.line};border-radius:8px;background:${C.soft};border-collapse:separate">
    ${tr}
  </table>`;
}

function button(label: string, href: string): string {
  return `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 24px">
    <tr>
      <td align="center" bgcolor="${C.accent}" style="border-radius:6px">
        <a href="${href}" target="_blank" style="display:inline-block;padding:12px 22px;font-family:${FONT};font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:6px">${esc(label)}</a>
      </td>
    </tr>
  </table>`;
}

export function renderEmail(c: EmailContent): string {
  const year = new Date().getFullYear();
  const link = `color:${C.muted};text-decoration:underline`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${esc(c.title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(c.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page}">
    <tr>
      <td align="center" style="padding:40px 16px 32px">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px">

          <!-- Card -->
          <tr>
            <td style="background:${C.card};border:1px solid ${C.border};border-radius:10px;padding:36px 40px 32px">
              <a href="${siteLink("/")}" target="_blank" style="text-decoration:none"><img src="${LOGO_URL}" width="${LOGO_W}" height="${LOGO_H}" alt="Baciid" style="display:block;border:0;outline:none;height:${LOGO_H}px;width:${LOGO_W}px;font-family:${FONT};font-size:18px;font-weight:700;line-height:${LOGO_H}px;color:${C.ink}"></a>

              <h1 style="margin:32px 0 16px;font-family:${FONT};font-size:22px;line-height:1.35;font-weight:600;color:${C.ink}">${esc(c.title)}</h1>
              ${c.body}
              ${c.details?.length ? detailsTable(c.details) : ""}
              ${c.cta ? button(c.cta.label, c.cta.href) : ""}
              ${c.after ?? ""}

              <p style="margin:8px 0 0;font-family:${FONT};font-size:15px;line-height:1.65;color:${C.body}">
                ${esc(site.name)}<br>
                <span style="font-size:13px;color:${C.muted}">Reply to this email, or message us on <a href="https://wa.me/252617561444" style="color:${C.accent};text-decoration:none">WhatsApp</a>.</span>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 8px 0;font-family:${FONT};font-size:12px;line-height:1.7;color:${C.muted}">
              ${esc(site.name)} · ${esc(site.location)}<br>
              <a href="${siteLink("/")}" style="${link}">baciid.com</a> &nbsp;·&nbsp;
              <a href="${portalLink("/")}" style="${link}">Client area</a> &nbsp;·&nbsp;
              <a href="${portalLink("/support")}" style="${link}">Support</a>
              ${c.footnote ? `<br><span style="color:${C.faint}">${c.footnote}</span>` : ""}
              <br><span style="color:${C.faint}">© ${year} ${esc(site.name)}</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
