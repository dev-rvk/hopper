import path from "node:path";
import type { NextConfig } from "next";

const root = path.resolve(__dirname, "../..");

const config: NextConfig = {
  experimental: { goRoutes: true, agentUpgrade: false },
  output: "standalone",
  outputFileTracingRoot: root,
  turbopack: { root },
  watchOptions: process.env.WATCHPACK_POLLING ? { pollIntervalMs: 1000 } : undefined,
  transpilePackages: ["@hopper/ui"],
};

export default config;
