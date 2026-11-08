import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Search engines and AI assistants (ChatGPT, Claude, Perplexity, Gemini) may read
// the public site so they can answer questions about Baciid correctly.
const AI_AGENTS = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  const base = site.url.replace(/\/$/, "");
  const disallow = ["/api/", "/portal/", "/admin/", "/cart", "/checkout"];
  return {
    rules: [
      { userAgent: AI_AGENTS, allow: "/", disallow },
      { userAgent: "*", allow: "/", disallow },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
