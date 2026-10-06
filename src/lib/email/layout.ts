/**
 * Branded HTML email layout.
 *
 * Table-based with inline styles so it renders the same in Gmail, Outlook,
 * Apple Mail and mobile clients. Brand: deep violet header with the white
 * Baciid logo (PNG — email clients block SVG), a purple accent rule, a white
 * card, and a quiet footer.
 */
import { site } from "@/lib/site";
import { PORTAL_URL } from "@/lib/hosts";

/** Public base for images in emails. Always the live site, so local test sends render too. */
const ASSET_BASE = (process.env.EMAIL_ASSET_URL || "https://baciid.com").replace(/\/$/, "");
const LOGO_URL = `${ASSET_BASE}/email/baciid-logo-white.png`;

const C = {
  page: "#f4f2f7",
  header: "#140a22",
  accent: "#7d00fa",
  ink: "#111014",
  body: "#3f3f46",
  muted: "#71717a",
  line: "#ececf1",
  soft: "#f8f7fb",
};

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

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
  /** Small purple label above the title. */
  eyebrow?: string;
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
        <td style="padding:12px 16px;font-family:${FONT};font-size:13px;color:${C.muted};${i ? `border-top:1px solid ${C.line};` : ""}">${esc(k)}</td>
        <td align="right" style="padding:12px 16px;font-family:${FONT};font-size:14px;font-weight:600;color:${C.ink};${i ? `border-top:1px solid ${C.line};` : ""}">${esc(v)}</td>
      </tr>`,
    )
    .join("");
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;border:1px solid ${C.line};border-radius:10px;background:${C.soft};border-collapse:separate">
    ${tr}
  </table>`;
}

function button(label: string, href: string): string {
  return `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px">
    <tr>
      <td align="center" bgcolor="${C.accent}" style="border-radius:8px">
        <a href="${href}" target="_blank" style="display:inline-block;padding:13px 26px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px">${esc(label)}</a>
      </td>
    </tr>
  </table>`;
}

export function renderEmail(c: EmailContent): string {
  const year = new Date().getFullYear();
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${esc(c.title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page}">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(c.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page}">
    <tr>
      <td align="center" style="padding:32px 16px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">

          <!-- Header -->
          <tr>
            <td style="background:${C.header};border-radius:14px 14px 0 0;padding:26px 36px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td><a href="${siteLink("/")}" target="_blank"><img src="${LOGO_URL}" width="132" height="49" alt="${esc(site.name)}" style="display:block;border:0;outline:none;height:49px;width:132px"></a></td>
                  <td align="right" style="font-family:${FONT};font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#b9a6d6">${c.eyebrow ? esc(c.eyebrow) : ""}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr><td style="background:${C.accent};height:3px;line-height:3px;font-size:0">&nbsp;</td></tr>

          <!-- Card -->
          <tr>
            <td style="background:#ffffff;border-radius:0 0 14px 14px;padding:36px 36px 20px">
              <h1 style="margin:0 0 18px;font-family:${FONT};font-size:24px;line-height:1.3;font-weight:700;color:${C.ink}">${esc(c.title)}</h1>
              ${c.body}
              ${c.details?.length ? detailsTable(c.details) : ""}
              ${c.cta ? button(c.cta.label, c.cta.href) : ""}
              ${c.after ?? ""}
              <p style="margin:24px 0 0;padding-top:20px;border-top:1px solid ${C.line};font-family:${FONT};font-size:14px;line-height:1.6;color:${C.body}">
                Questions? Reply to this email or reach us on <a href="https://wa.me/252617561444" style="color:${C.accent};text-decoration:none;font-weight:600">WhatsApp</a>.<br>
                <span style="color:${C.muted}">— The ${esc(site.name)} team</span>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:24px 24px 8px;font-family:${FONT};font-size:12px;line-height:1.7;color:${C.muted}">
              <a href="${siteLink("/")}" style="color:${C.muted};text-decoration:none">baciid.com</a>
              &nbsp;·&nbsp;
              <a href="${portalLink("/")}" style="color:${C.muted};text-decoration:none">Client area</a>
              &nbsp;·&nbsp;
              <a href="${portalLink("/support")}" style="color:${C.muted};text-decoration:none">Support</a>
              <br>
              ${esc(site.name)} · Business technology &amp; professional services · ${esc(site.location)}
              ${c.footnote ? `<br><span style="color:#a1a1aa">${c.footnote}</span>` : ""}
              <br><span style="color:#a1a1aa">© ${year} ${esc(site.name)}</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
