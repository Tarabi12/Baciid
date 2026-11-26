import type { IconName } from "@/components/ui/icon";
import { articleBodies } from "./article-bodies";

export type ResourceCategory = { name: string; icon: IconName; description: string };

export const resourceCategories: ResourceCategory[] = [
  { name: "Business Guides", icon: "book", description: "Practical guidance for organizing and growing a business." },
  { name: "Technology Insights", icon: "zap", description: "How modern systems support better operations." },
  { name: "Accounting & Finance", icon: "wallet", description: "Financial discipline, reporting, and decision-making." },
  { name: "Cloud & Hosting Guides", icon: "cloud", description: "Domains, hosting, and running a reliable online presence." },
  { name: "Company News", icon: "news", description: "Updates and announcements from Baciid Enterprise." },
  { name: "Articles", icon: "file", description: "Perspectives on business technology and services." },
];

export type Article = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readingTime: string;
  date: string; // ISO
  featured?: boolean;
  /** Full text (see article-bodies.ts); absent for posts still being written. */
  body?: string;
};

/**
 * Built-in articles (database posts from Admin → Content are listed first).
 * No fabricated data, statistics, or client results are included.
 */
const rawArticles: Omit<Article, "readingTime" | "body">[] = [
  {
    slug: "ict-solutions-in-somalia-guide",
    title: "ICT solutions in Somalia: a practical guide for businesses",
    category: "Business Guides",
    excerpt:
      "What ICT solutions a business in Somalia needs, where to start, and how to choose the right ICT partner.",
    date: "2026-11-26",
    featured: true,
  },
  {
    slug: "what-is-business-technology",
    title: "What is business technology? A plain guide for business owners",
    category: "Technology Insights",
    excerpt:
      "Business technology explained simply: the main types, why it matters for small businesses, and how to adopt it without overspending.",
    date: "2026-11-26",
  },
  {
    slug: "how-to-register-a-so-domain",
    title: "How to register a .so domain for your business",
    category: "Cloud & Hosting Guides",
    excerpt:
      "A step-by-step guide to choosing and registering a .so domain, checking if a name is taken, and putting it to work.",
    date: "2026-11-26",
  },
  {
    slug: "what-is-erp",
    title: "What is ERP, and does your business need one?",
    category: "Technology Insights",
    excerpt:
      "ERP explained: how it works, the signs your business needs one, and how to implement it successfully.",
    date: "2026-11-26",
  },
  {
    slug: "connecting-operations-to-your-accounting-core",
    title: "Connecting daily operations to your accounting core",
    category: "Technology Insights",
    excerpt:
      "Why connected systems turn everyday business activity into information management can actually use.",
    date: "2026-09-01",
  },
  {
    slug: "choosing-the-right-hosting-for-your-business",
    title: "Choosing the right hosting for your business website",
    category: "Cloud & Hosting Guides",
    excerpt:
      "A simple framework for matching a hosting package to the size and goals of your website.",
    date: "2026-08-20",
  },
  {
    slug: "getting-ready-for-year-end-account-closing",
    title: "Getting ready for year-end account closing",
    category: "Accounting & Finance",
    excerpt:
      "Preparation steps that make period-end and year-end closing smoother and more accurate.",
    date: "2026-08-05",
  },
  {
    slug: "building-a-credible-business-website",
    title: "What makes a business website feel credible",
    category: "Business Guides",
    excerpt:
      "The structure, clarity, and details that help a website build trust with real customers.",
    date: "2026-07-18",
  },
];

const WPM = 220;

/** Built-in articles with their full text and an estimated reading time. */
export const articles: Article[] = rawArticles.map((a) => {
  const body = articleBodies[a.slug];
  const words = `${a.excerpt} ${body ?? ""}`.trim().split(/\s+/).length;
  return { ...a, body, readingTime: `${Math.max(2, Math.round(words / WPM))} min read` };
});
