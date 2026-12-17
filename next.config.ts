import type { NextConfig } from "next";

const config: NextConfig = {
  // Image uploads from the admin dashboard travel through a server action.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async redirects() {
    return [
      // Keep old GitBook links working.
      { source: "/readme", destination: "/", permanent: true },
      { source: "/:path(.*)\\.md", destination: "/:path", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
    ];
  },
};

export default config;
