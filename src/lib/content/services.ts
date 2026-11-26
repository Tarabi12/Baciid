import type { IconName } from "@/components/ui/icon";

export type ServiceProcessStep = {
  title: string;
  description: string;
};

export type Service = {
  slug: string;
  index: string;
  name: string;
  icon: IconName;
  tagline: string;
  summary: string;
  overview: string;
  capabilities: string[];
  benefits: { title: string; description: string }[];
  audience: string[];
  process: ServiceProcessStep[];
  related: string[]; // other service slugs
};

/**
 * The five core solution areas. These power the homepage "What We Do" grid,
 * the /solutions overview, and each /services/[slug] detail page.
 */
export const services: Service[] = [
  {
    slug: "erp-solutions",
    index: "01",
    name: "ERP Solutions",
    icon: "layers",
    tagline: "Run the whole business on one connected core.",
    summary:
      "Modern business management systems that organize operations, finance, sales, inventory, purchasing, payroll, and reporting.",
    overview:
      "We implement modern ERP systems that connect the moving parts of a business into a single, organized core. Instead of scattered spreadsheets and disconnected tools, teams work from one source of truth, from the first sale to the closing report.",
    capabilities: [
      "Finance & accounting core",
      "Sales & invoicing",
      "Purchasing & suppliers",
      "Inventory & stock control",
      "Payroll & employees",
      "Dashboards & business reporting",
    ],
    benefits: [
      {
        title: "One source of truth",
        description:
          "Connected modules remove duplicate data entry and reconcile operations with finance automatically.",
      },
      {
        title: "Clear visibility",
        description:
          "Real-time dashboards and reports give management the information needed to act with confidence.",
      },
      {
        title: "Room to scale",
        description:
          "Configurable modules grow with the business as processes and teams expand.",
      },
    ],
    audience: [
      "Retail & trading businesses",
      "Restaurants & hospitality",
      "Real estate operators",
      "Growing SMEs standardizing operations",
    ],
    process: [
      { title: "Discover", description: "Map how the business actually works today." },
      { title: "Design", description: "Configure modules around real workflows." },
      { title: "Implement", description: "Migrate data, train teams, and go live." },
      { title: "Support", description: "Refine and extend as the business grows." },
    ],
    related: ["audit-accounting", "web-development", "cloud-services"],
  },
  {
    slug: "audit-accounting",
    index: "02",
    name: "Audit & Accounting",
    icon: "shield-check",
    tagline: "Accurate records, stronger discipline, clear reporting.",
    summary:
      "Professional accounting, financial review, audit, reconciliation, reporting, and account-closing services.",
    overview:
      "Our professional financial services help businesses maintain accurate records, strengthen financial discipline, and report with clarity. Engagements are delivered through defined packages, with scope and standards confirmed in each service agreement.",
    capabilities: [
      "Bookkeeping & accounting support",
      "Financial statement preparation",
      "Account reconciliation & review",
      "Receivables & payables support",
      "Financial & internal control review",
      "Period-end & year-end account closing",
    ],
    benefits: [
      {
        title: "Trusted numbers",
        description:
          "Independent review and reconciliation give owners and stakeholders confidence in the figures.",
      },
      {
        title: "Financial discipline",
        description:
          "Structured processes and controls reduce errors and strengthen accountability.",
      },
      {
        title: "Decision-ready reporting",
        description:
          "Clear management reporting turns records into information leadership can use.",
      },
    ],
    audience: [
      "Businesses needing reliable bookkeeping",
      "Organizations preparing for review or audit",
      "Companies closing periods or year-end",
      "SMEs setting up an accounting function",
    ],
    process: [
      { title: "Assess", description: "Review current records and needs." },
      { title: "Define", description: "Agree scope, period, and deliverables." },
      { title: "Deliver", description: "Execute the engagement to standard." },
      { title: "Report", description: "Present findings and recommendations." },
    ],
    related: ["erp-solutions", "cloud-services", "branding"],
  },
  {
    slug: "branding",
    index: "03",
    name: "Branding Services",
    icon: "sparkles",
    tagline: "A clear identity and consistent communication.",
    summary:
      "Brand identity, visual design, marketing materials, digital content, and professional business communication.",
    overview:
      "Businesses need more than a system, they need a clear identity. We align creative work with a customer's brand, audience, and objectives so they present themselves professionally and communicate their value across every channel.",
    capabilities: [
      "Brand identity & visual design",
      "Marketing & promotional materials",
      "Social media content & management",
      "Business photography & videography",
      "Digital content creation",
      "Campaign & communication support",
    ],
    benefits: [
      {
        title: "Recognition",
        description: "A consistent identity helps customers recognize and remember the business.",
      },
      {
        title: "Credibility",
        description: "Professional design signals quality and builds trust before the first conversation.",
      },
      {
        title: "Clear message",
        description: "Aligned communication helps the business express its value with confidence.",
      },
    ],
    audience: [
      "New businesses building an identity",
      "Established firms refreshing their brand",
      "Companies launching campaigns",
      "Businesses growing their digital presence",
    ],
    process: [
      { title: "Discover", description: "Understand brand, audience, and goals." },
      { title: "Design", description: "Craft identity and creative direction." },
      { title: "Produce", description: "Deliver assets and content." },
      { title: "Support", description: "Maintain consistency over time." },
    ],
    related: ["web-development", "erp-solutions", "cloud-services"],
  },
  {
    slug: "web-development",
    index: "04",
    name: "Web Development",
    icon: "code",
    tagline: "A credible, functional online presence.",
    summary:
      "Corporate websites, business & portfolio sites, e-commerce, landing pages, and customized web platforms.",
    overview:
      "We build websites that communicate a business clearly and support its digital objectives. We start from the business goal, structure information for the audience, and deliver a practical, professional digital experience.",
    capabilities: [
      "Corporate & business websites",
      "Service & portfolio websites",
      "E-commerce websites",
      "Landing pages & campaign sites",
      "Customized web platforms",
      "Maintenance & content support",
    ],
    benefits: [
      {
        title: "Credibility",
        description: "A professional website strengthens trust with customers and partners.",
      },
      {
        title: "Reach",
        description: "Clear structure and SEO foundations help the right people find the business.",
      },
      {
        title: "Foundation for growth",
        description: "A well-built platform supports customer acquisition and future features.",
      },
    ],
    audience: [
      "Businesses needing a first professional site",
      "Companies selling online",
      "Organizations launching a campaign",
      "Teams needing a custom platform",
    ],
    process: [
      { title: "Discover", description: "Define objectives and audience." },
      { title: "Design", description: "Structure content and craft the experience." },
      { title: "Build", description: "Develop, test, and launch." },
      { title: "Support", description: "Maintain and improve the site." },
    ],
    related: ["branding", "cloud-services", "erp-solutions"],
  },
  {
    slug: "cloud-services",
    index: "05",
    name: "Cloud Services",
    icon: "cloud",
    tagline: "Reliable hosting and domains for your online presence.",
    summary:
      "Web hosting and domain registration for businesses that need a reliable online presence.",
    overview:
      "Baciid Cloud provides web hosting and domain registration so businesses have a dependable foundation online. Search and register domains, choose a hosting package, and manage renewals, all under one account. Infrastructure is delivered through established reseller providers.",
    capabilities: [
      "Domain search & registration",
      "Domain renewal & management",
      "Web hosting packages",
      "SSL & professional support",
      "Package comparison & scaling",
      "Subscription & order management",
    ],
    benefits: [
      {
        title: "One place to manage",
        description: "Domains, hosting, renewals, and invoices sit together in your account.",
      },
      {
        title: "Reliable foundation",
        description: "Established infrastructure keeps business websites available and secure.",
      },
      {
        title: "Scales with you",
        description: "Move from a starter site to enterprise resources as needs grow.",
      },
    ],
    audience: [
      "Businesses launching a new website",
      "Companies registering a brand domain",
      "Organizations needing reliable hosting",
      "Customers consolidating online services",
    ],
    process: [
      { title: "Search", description: "Find the right domain for the business." },
      { title: "Choose", description: "Select a hosting package that fits." },
      { title: "Configure", description: "Set up the service and add SSL." },
      { title: "Manage", description: "Renew and scale from your account." },
    ],
    related: ["web-development", "erp-solutions", "branding"],
  },
  {
    slug: "it-consulting-support",
    index: "06",
    name: "IT Consultant & Support",
    icon: "cpu",
    tagline: "Technology guidance and dependable support.",
    summary:
      "IT consulting, systems setup, technical support, and ongoing maintenance to keep your business running.",
    overview:
      "We help businesses choose, set up, and support the technology they rely on. From advising on the right systems and tools to hands-on setup and day-to-day technical support, we keep operations running smoothly so your team can focus on the work that matters.",
    capabilities: [
      "IT consulting and advisory",
      "Systems and software setup",
      "Technical support and troubleshooting",
      "Maintenance and updates",
      "Network and device support",
      "User training and documentation",
    ],
    benefits: [
      {
        title: "Right decisions",
        description: "Practical advice on the technology and tools that actually fit your business.",
      },
      {
        title: "Less downtime",
        description: "Responsive support keeps systems available and teams productive.",
      },
      {
        title: "Peace of mind",
        description: "Ongoing maintenance and a partner you can call whenever you need help.",
      },
    ],
    audience: [
      "Businesses setting up new systems",
      "Teams that need reliable IT support",
      "Companies without an in-house IT team",
      "Organizations improving their technology",
    ],
    process: [
      { title: "Assess", description: "Understand your setup, tools, and needs." },
      { title: "Advise", description: "Recommend the right systems and approach." },
      { title: "Implement", description: "Set up and configure with care." },
      { title: "Support", description: "Stay available for maintenance and help." },
    ],
    related: ["erp-solutions", "cloud-services", "web-development"],
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}

const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/**
 * Question-and-answer pairs for a service page, built only from the service's
 * own content. Each answer leads with the direct answer so search engines and
 * AI assistants can quote it as-is.
 */
export function serviceFaqs(s: Service): { q: string; a: string }[] {
  return [
    {
      q: `What does the ${s.name} service from Baciid Enterprise cover?`,
      a: `${s.summary} ${s.overview}`,
    },
    {
      q: `What is included in Baciid's ${s.name} service?`,
      a: `It includes ${list(s.capabilities.map((c) => c.toLowerCase()))}.`,
    },
    {
      q: `Who is the ${s.name} service for?`,
      a: `It is built for ${list(s.audience.map((x) => x.toLowerCase()))}.`,
    },
    {
      q: `How does Baciid deliver ${s.name}?`,
      a: `In ${s.process.length} steps. ${s.process.map((p, i) => `${i + 1}. ${p.title}: ${p.description}`).join(" ")}`,
    },
    {
      q: `Does Baciid provide ${s.name} in Somalia?`,
      a: `Yes. Baciid Enterprise provides ${s.name} to businesses across Somalia, with support in Somali and English. Email info@baciid.com or use the contact page on baciid.com to get started.`,
    },
  ];
}
