import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/quick-card",
        destination: "/",
        permanent: true,
      },
      {
        source: "/quick-card/:path*",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
