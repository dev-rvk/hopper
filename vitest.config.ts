import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["apps/web/features/**/*.test.{ts,tsx}", "packages/ui/src/**/*.test.{ts,tsx}"],
    globals: true,
  },
});
