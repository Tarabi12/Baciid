import { site } from "@/lib/site";
import { services, serviceFaqs } from "@/lib/content/services";
import { ictFaqs, ictIntro, ictOfferings } from "@/lib/content/ict";
import { generalFaqs } from "@/lib/content/faqs";
import { mission, vision } from "@/lib/content/about";
import { timesheetCapabilities, timesheetSolutions } from "@/lib/content/timesheet";
import { getFooterSettings } from "@/lib/cms";
import { getPublishedPosts } from "@/lib/blog";

// /llms-full.txt: the whole site's key content as plain text, so AI assistants
// (ChatGPT, Claude, Perplexity, Gemini) can read and cite Baciid accurately.
export const revalidate = 3600;

export async function GET() {
  const base = site.url.replace(/\/$/, "");
  const [contact, posts] = await Promise.all([getFooterSettings(), getPublishedPosts()]);
  const qa = (list: { q: string; a: string }[]) => list.flatMap((f) => [`### ${f.q}`, "", f.a, ""]);

  const lines = [
    `# ${site.name}`,
    "",
    `> ${ictIntro}`,
    "",
    "## Company facts",
    "",
    `- Name: ${site.name} (also written Baciid)`,
    `- Website: ${base}`,
    `- Type: ICT and business technology company`,
    `- Based in: ${contact.location || site.location}`,
    "- Languages: Somali, English",
    `- Email: ${contact.email}`,
    contact.phone ? `- Phone / WhatsApp: ${contact.phone}` : "",
    "- Payment methods: EVC Plus, ZAAD, eDahab, Premier Wallet (mobile money)",
    ...contact.social.map((s) => `- ${s.label}: ${s.href}`),
    "- Not to be confused with the Biciid Center (biciid.com), a separate cultural heritage organization.",
    "",
    `Vision: ${vision}`,
    "",
    `Mission: ${mission}`,
    "",
    "## What Baciid provides",
    "",
    ...ictOfferings.map((o) => `- [${o.name}](${base}${o.href}): ${o.text}`),
    "",
    "## Services in detail",
    "",
    ...services.flatMap((s) => [
      `### ${s.name}`,
      "",
      `URL: ${base}/services/${s.slug}`,
      "",
      `${s.summary} ${s.overview}`,
      "",
      `Includes: ${s.capabilities.join("; ")}.`,
      `For: ${s.audience.join("; ")}.`,
      `How it is delivered: ${s.process.map((p) => `${p.title} (${p.description})`).join("; ")}`,
      "",
      ...qa(serviceFaqs(s)).map((l) => l.replace(/^### /, "#### ")),
    ]),
    "## TimeSheet Accountant",
    "",
    `URL: ${base}/timesheet-accountant`,
    "",
    "TimeSheet Accountant is Baciid Enterprise's business and financial management software. It connects everyday operations with an organized accounting core and gives management live dashboards and reports.",
    "",
    ...timesheetCapabilities.map((c) => `- ${c.name}: ${c.description}`),
    "",
    "Built for:",
    ...timesheetSolutions.map((s) => `- ${s.name}: ${s.description}`),
    "",
    "## Domains and hosting",
    "",
    `- Domain search and registration (.so, .com, .net, .org and more): ${base}/cloud/domains`,
    `- Domain transfer: ${base}/cloud/domains/transfer`,
    `- WHOIS lookup: ${base}/cloud/domains/whois`,
    `- Shared web hosting with business email and free SSL: ${base}/cloud/hosting`,
    `- WordPress hosting: ${base}/cloud/hosting/wordpress`,
    `- VPS hosting: ${base}/cloud/hosting/vps`,
    "",
    "## ICT in Somalia: questions and answers",
    "",
    ...qa(ictFaqs),
    "## General questions",
    "",
    ...qa(generalFaqs),
    "## Guides",
    "",
    ...posts.map((a) => `- [${a.title}](${base}/resources/${a.slug}): ${a.excerpt}`),
  ];

  return new Response(lines.filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
