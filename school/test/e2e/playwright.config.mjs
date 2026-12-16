// Browser tests for the school. They run against a local preview build only.
//   npm run e2e                                   bundled Chromium (CI installs it)
//   SCHOOL_E2E_CHANNEL=chrome npm run e2e         the Chrome already on this machine
//   SCHOOL_E2E_ROOT=unit1 npm run e2e             only the finished Unit 1
//   SCHOOL_E2E_ROOT=courses npm run e2e           a temporary school of three courses
import { defineConfig } from "@playwright/test";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.SCHOOL_E2E_PORT ?? 4391);
const channel = process.env.SCHOOL_E2E_CHANNEL || undefined;

export default defineConfig({
  testDir: here,
  testMatch: "*.spec.mjs",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["list"]],
  outputDir: join(tmpdir(), "school-e2e-results"),
  timeout: 30_000,
  use: { baseURL: `http://localhost:${PORT}`, channel, locale: "en-GB", trace: "off", screenshot: "off", video: "off" },
  webServer: { command: "node server.mjs", cwd: here, port: PORT, reuseExistingServer: false, timeout: 180_000, stdout: "pipe" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true } },
  ],
});
