import { defineConfig } from "@playwright/test"

const baseURL = process.env.SMOKE_BASE_URL

if (!baseURL) {
  throw new Error("Set SMOKE_BASE_URL to the address of the running Ratio.")
}

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results/e2e",
  timeout: 60000,
  expect: { timeout: 15000 },
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  use: {
    baseURL,
    channel: process.env.SMOKE_BROWSER ?? "msedge",
    locale: "pt-BR",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
})
