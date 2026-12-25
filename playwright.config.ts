import { defineConfig } from "@playwright/test";

const port = 3100;
// En local, un Chromium déjà installé peut être indiqué ici.
const executablePath = process.env.PW_CHROMIUM || undefined;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}`, launchOptions: { executablePath }, trace: "on-first-retry" },
  projects: [
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: "ordinateur", use: { viewport: { width: 1440, height: 900 } } },
  ],
  // Faux Groq et faux PostHog, ouverts par tests/admin.spec.ts : aucun essai ne part chez eux.
  webServer: { command: `pnpm start -p ${port}`, port, reuseExistingServer: !process.env.CI, env: { GROQ_ADRESSE: "http://127.0.0.1:3199", POSTHOG_ADRESSE: "http://127.0.0.1:3198" } },
});
