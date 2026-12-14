import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.E2E_RUN === "1" ? ".next-e2e" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
