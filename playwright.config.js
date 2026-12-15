import { defineConfig } from "@playwright/test";
import { env } from "node:process";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./browser",
  testMatch: "**/*.smoke.js",
  timeout: 60000,
  expect: { timeout: 15000 },
  workers: 2,
  use: { baseURL },
  projects: [
    { name: "chromium", use: { browserName: "chromium", channel: env.PLAYWRIGHT_CHANNEL || undefined } },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",
    url: baseURL,
    env: { VITE_API_BASE_URL: "http://127.0.0.1:4173/api" },
  },
});
