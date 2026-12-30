import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./examples",
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { trace: "retain-on-failure" }
});
