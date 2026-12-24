import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The progress-report PDF reads its Inter fonts and logo at runtime.
  outputFileTracingIncludes: {
    "/api/admin/progress-report": ["./src/lib/pdf-assets/**"],
    "/api/admin/tutor-report": ["./src/lib/pdf-assets/**"],
  },
};

export default nextConfig;
