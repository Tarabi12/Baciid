import { site } from "@/lib/site";
import { services } from "@/lib/content/services";
import { getFooterSettings } from "@/lib/cms";

// /llms.txt: a plain summary of Baciid for AI assistants (llmstxt.org format).
export const revalidate = 3600;

export async function GET() {
  const base = site.url.replace(/\/$/, "");
  const contact = await getFooterSettings();

  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.name} (also known as Baciid, ${site.domain}) is a Somali ICT and business technology company. It helps businesses become more organized, digital, financially informed and operationally efficient: ERP systems, audit and accounting, branding, web and app development, cloud services, IT support, domain registration and web hosting, from one partner.`,
    "",
    `- Website: ${base}`,
    `- Based in: ${contact.location || site.location}`,
    `- Email: ${contact.email}`,
    contact.phone ? `- Phone / WhatsApp: ${contact.phone}` : "",
    "- Languages: Somali, English",
    ...contact.social.map((s) => `- ${s.label}: ${s.href}`),
    "",
    "Not to be confused with the Biciid Center (biciid.com), a separate cultural heritage organization.",
    "",
    "## Services",
    "",
    ...services.map((s) => `- [${s.name}](${base}/services/${s.slug}): ${s.summary}`),
    "",
    "## Cloud: domains and hosting",
    "",
    `- [Domain registration](${base}/cloud/domains): search and register .so, .com, .net, .org and other domains.`,
    `- [Domain transfer](${base}/cloud/domains/transfer): move an existing domain to Baciid.`,
    `- [WHOIS lookup](${base}/cloud/domains/whois): check who a domain is registered to.`,
    `- [Web hosting](${base}/cloud/hosting): shared hosting with professional email.`,
    `- [WordPress hosting](${base}/cloud/hosting/wordpress): managed hosting for WordPress sites.`,
    `- [VPS hosting](${base}/cloud/hosting/vps): virtual servers with dedicated resources.`,
    "",
    "## Products",
    "",
    `- [TimeSheet Accountant](${base}/timesheet-accountant): business and financial management software, set up and supported by Baciid.`,
    "",
    "## Company",
    "",
    `- [ICT solutions in Somalia](${base}/ict-solutions-somalia): overview of every service, key facts and answers to common questions.`,
    `- [About Baciid](${base}/about)`,
    `- [FAQs](${base}/faqs)`,
    `- [Contact](${base}/contact)`,
    `- [Blog and resources](${base}/resources)`,
    "",
    "## Optional",
    "",
    `- [Full text for AI assistants](${base}/llms-full.txt): every service, question and answer on one page.`,
    "",
  ];

  return new Response(lines.filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
