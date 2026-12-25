import type { NextConfig } from "next";
import { SECURITY_HEADERS } from "@/core/security/headers";

/**
 * Production hardening (Wave W8-B): every route ships the canonical OWASP
 * security headers from src/core/security/headers.ts (single definition —
 * Constitution §4). Standalone output stays enabled for the lightweight VPS
 * deployment kit under deploy/ (docs/06-DEPLOYMENT-RUNBOOK.md).
 */
const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS.map(({ key, value }) => ({ key, value })),
      },
    ];
  },
};

export default nextConfig;
