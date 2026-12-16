import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests", workers: 1,
  use: { baseURL: "http://localhost:3100", viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"], launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" } },
  webServer: { command: "npm run start -- --port 3100", url: "http://localhost:3100/studio/login", reuseExistingServer: false, env: { STUDIO_PASSWORD: "test-only-password-with-at-least-32-characters", STUDIO_SESSION_SECRET: "test-only-session-secret-with-at-least-32-characters" } },
});
