import type { IconName } from "@/components/ui/icon";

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
};

/**
 * Placeholder editorial entries. Replace with CMS/database-driven content.
 * No fabricated data, statistics, or client results are included.
 */
export const articles: Article[] = [
  {
    slug: "connecting-operations-to-your-accounting-core",
    title: "Connecting daily operations to your accounting core",
    category: "Technology Insights",
    excerpt:
      "Why connected systems turn everyday business activity into information management can actually use.",
    readingTime: "5 min read",
    date: "2026-09-01",
    featured: true,
  },
  {
    slug: "choosing-the-right-hosting-for-your-business",
    title: "Choosing the right hosting for your business website",
    category: "Cloud & Hosting Guides",
    excerpt:
      "A simple framework for matching a hosting package to the size and goals of your website.",
    readingTime: "4 min read",
    date: "2026-08-20",
  },
  {
    slug: "getting-ready-for-year-end-account-closing",
    title: "Getting ready for year-end account closing",
    category: "Accounting & Finance",
    excerpt:
      "Preparation steps that make period-end and year-end closing smoother and more accurate.",
    readingTime: "6 min read",
    date: "2026-08-05",
  },
  {
    slug: "building-a-credible-business-website",
    title: "What makes a business website feel credible",
    category: "Business Guides",
    excerpt:
      "The structure, clarity, and details that help a website build trust with real customers.",
    readingTime: "5 min read",
    date: "2026-07-18",
  },
];
