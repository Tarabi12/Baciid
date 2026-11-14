/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // PostHog's API paths end with a slash; keep them as they are.
  skipTrailingSlashRedirect: true,
  // PostHog analytics go through our own domain so ad blockers don't drop them:
  // /ingest for US projects, /ingest-eu for EU projects.
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
      { source: "/ingest-eu/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest-eu/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ];
  },
  poweredByHeader: false,
  // File manager uploads go through server actions (Nginx caps bodies at 25 MB).
  experimental: {
    serverActions: { bodySizeLimit: "25mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
    ];
  },
};

export default nextConfig;
