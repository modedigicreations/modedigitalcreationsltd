import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const TEST_DB = process.env.E2E_DATABASE_URL || "postgres://mode:mode@localhost:5432/mode_site_test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  timeout: 60_000,
  use: { baseURL: `http://localhost:${PORT}`, trace: "off" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 900 } } },
  ],
  webServer: {
    command: `bunx tsx tests/e2e/prepare-db.ts && bunx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: TEST_DB,
      BETTER_AUTH_URL: `http://localhost:${PORT}`,
      SITE_URL: `http://localhost:${PORT}`,
      BETTER_AUTH_SECRET: "e2e-secret-e2e-secret-e2e-secret-0123456789",
      RESEND_API_KEY: "",
      // Contact emails go to a local catcher started by the contact-form test.
      SMTP_HOST: "127.0.0.1",
      SMTP_PORT: "2526",
      SMTP_SECURE: "false",
      CONTACT_NOTIFY_TO: "",
    },
  },
});
