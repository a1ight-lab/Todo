import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/ui",
  webServer: {
    command: "npm run dev -- --host 127.0.0.1",
    url: "http://127.0.0.1:1420",
    reuseExistingServer: true
  },
  use: {
    baseURL: "http://127.0.0.1:1420",
    ...devices["Desktop Chrome"]
  }
});
