import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  use: { baseURL: "http://localhost:4321" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npx --yes serve -l 4321 .",
    url: "http://localhost:4321/examples/plain-html/index.html",
    reuseExistingServer: true,
  },
});
