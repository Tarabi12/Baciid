import type { IconName } from "@/components/ui/icon";

/**
 * Content for /ict-solutions-somalia, the page aimed at searches such as
 * "ICT solutions in Somalia", "IT company in Somalia" and "business technology".
 * Answers lead with the direct answer (for answer engines and AI assistants)
 * and only state facts that are true of Baciid Enterprise.
 */

export const ictIntro =
  "Baciid Enterprise is a Somali ICT and business technology company. We set up ERP and accounting systems, build websites and apps, register .so and international domains, host websites and business email, and support your IT, all from one team that works in Somali and English.";

export const ictOfferings: { name: string; href: string; icon: IconName; text: string }[] = [
  { name: "ERP & business systems", href: "/services/erp-solutions", icon: "layers", text: "Finance, sales, inventory, purchasing and payroll on one connected system." },
  { name: "TimeSheet Accountant", href: "/timesheet-accountant", icon: "chart", text: "Our business and financial management software, with live dashboards and reports." },
  { name: "Web & app development", href: "/services/web-development", icon: "code", text: "Company websites, e-commerce, landing pages and custom web platforms." },
  { name: "Domain registration", href: "/cloud/domains", icon: "globe", text: "Register .so, .com, .net, .org and other domains in minutes." },
  { name: "Web hosting & email", href: "/cloud/hosting", icon: "server", text: "Shared, WordPress and VPS hosting with professional business email and free SSL." },
  { name: "IT consulting & support", href: "/services/it-consulting-support", icon: "support", text: "Systems setup, technical support and ongoing maintenance." },
  { name: "Audit & accounting", href: "/services/audit-accounting", icon: "wallet", text: "Bookkeeping, reconciliation, financial review, audit and year-end closing." },
  { name: "Branding & digital content", href: "/services/branding", icon: "sparkles", text: "Brand identity, marketing materials, photography and video." },
];

export const ictReasons: { title: string; text: string; icon: IconName }[] = [
  { title: "One partner for everything", text: "Systems, accounting, website, domain, hosting and email from one accountable team instead of five suppliers.", icon: "handshake" },
  { title: "Built for Somalia", text: "Solutions shaped for how businesses in Somalia actually work, including .so domains and local workflows.", icon: "compass" },
  { title: "Pay with mobile money", text: "Pay invoices with EVC Plus, ZAAD, eDahab or Premier Wallet. No foreign card needed.", icon: "wallet" },
  { title: "Support in Somali and English", text: "Talk to a team that understands your business, by email, phone or WhatsApp.", icon: "support" },
];

export const ictFaqs: { q: string; a: string }[] = [
  {
    q: "What ICT solutions does Baciid Enterprise offer in Somalia?",
    a: "Baciid Enterprise offers ERP and business management systems, TimeSheet Accountant software, website and app development, domain registration (including .so), web hosting with business email, IT consulting and support, audit and accounting, and branding. Businesses in Somalia can get all of these from one team.",
  },
  {
    q: "What is business technology?",
    a: "Business technology is the software, systems and online services a company uses to run and grow: accounting and ERP systems, websites, domains, email, hosting, data and reporting. Good business technology replaces paper and scattered spreadsheets with connected systems, so owners can see sales, stock and finances clearly and make better decisions.",
  },
  {
    q: "How do I choose an ICT company in Somalia?",
    a: "Look for a company that can show working systems, explains costs up front, supports you after launch, accepts local payment methods, and works in your language. Baciid Enterprise covers the whole stack, from business systems and accounting to websites, domains and hosting, and supports clients in Somali and English.",
  },
  {
    q: "Can I register a .so domain for my business?",
    a: "Yes. You can search for and register a .so domain on baciid.com, together with .com, .net, .org and other extensions, and manage it with your hosting and email from your Baciid account.",
  },
  {
    q: "How do I pay for Baciid's services?",
    a: "You can pay with mobile money: EVC Plus, ZAAD, eDahab or Premier Wallet. After paying, you enter the transaction reference on your invoice in the Baciid client area and our team confirms it.",
  },
  {
    q: "Does Baciid work with small businesses?",
    a: "Yes. Baciid works with businesses of every size, from a single shop or restaurant to larger organizations, and its services scale as the business grows.",
  },
  {
    q: "How do I get started with Baciid Enterprise?",
    a: "Send a message through the contact page on baciid.com, email info@baciid.com, or book a free demo. The team will review what you need and recommend a practical way forward.",
  },
];
