import type { NextConfig } from "next";

// =========================================
// BSN — NEXT.JS CONFIGURATION
// =========================================

const nextConfig: NextConfig = {
  outputFileTracingExcludes: {
    "/api/photos": [
      "./public/events/**/*",
      "./.bsn-cache/**/*",
    ],

    "/api/raw": [
      "./public/events/**/*",
      "./.bsn-cache/**/*",
    ],
  },
};

export default nextConfig;