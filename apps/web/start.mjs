import { cpSync } from "node:fs";
import { resolve } from "node:path";

// Standalone changes its working directory and does not copy static assets.
process.env.HOPPER_DB = resolve(process.env.HOPPER_DB || "data/hopper.db");
process.env.HOSTNAME = "127.0.0.1";
process.env.PORT = "4646";
cpSync(".next/static", ".next/standalone/apps/web/.next/static", { recursive: true });
await import("./.next/standalone/apps/web/server.js");
