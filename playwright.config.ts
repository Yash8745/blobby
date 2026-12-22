import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// The installed Chrome, where there is one, so no browser has to be downloaded.
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const site = "http://127.0.0.1:4310/blobby/";

// Needs a build made with NEXT_PUBLIC_BASE_PATH=/blobby.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 6,
  use: { baseURL: site },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: existsSync(chrome) ? { executablePath: chrome } : {},
      },
    },
  ],
  webServer: {
    command: "node scripts/serve-sub.mjs",
    url: site,
    // Locally a running preview of the same out/ folder is fine; CI always starts its own.
    reuseExistingServer: !process.env.CI,
  },
});
