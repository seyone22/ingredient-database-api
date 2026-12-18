import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Link",
    value:
      '</.well-known/api-catalog>; rel="api-catalog", </documentation>; rel="service-doc", </docs/api/openapi.yaml>; rel="service-desc", </llms.txt>; rel="describedby"',
  },
];

const publicEdgeCacheHeaders = [
  {
    key: "CDN-Cache-Control",
    value: "public, s-maxage=900, stale-while-revalidate=3600",
  },
  {
    key: "Cloudflare-CDN-Cache-Control",
    value: "public, s-maxage=900, stale-while-revalidate=3600",
  },
  {
    key: "Vary",
    value: "Accept",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/protien",
        destination: "/protein",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      ...[
        "/",
        "/prices",
        "/prices/:path*",
        "/protein",
        "/movers",
        "/markets",
        "/markets/:path*",
        "/stores/:path*",
        "/recipes",
        "/recipes/:path*",
        "/ingredient/:path*",
        "/about",
        "/documentation",
        "/documentation/:path*",
      ].map((source) => ({
        source,
        headers: publicEdgeCacheHeaders,
      })),
    ];
  },
};

export default nextConfig;
