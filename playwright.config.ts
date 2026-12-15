import { defineConfig, devices } from "@playwright/test";

const databaseUrl = new URL(process.env.DATABASE_URL ?? "http://invalid");

const localDatabase = ["127.0.0.1", "localhost", "[::1]"].includes(
  databaseUrl.hostname,
);

const testDatabase = /^\/barista_flow_e2e_[a-f0-9]{24}$/.test(
  databaseUrl.pathname,
);

const port = Number(process.env.E2E_PORT);

const validPort = Number.isInteger(port) && port >= 1 && port <= 65535;

if (
  process.env.E2E_RUN !== "1" ||
  !localDatabase ||
  databaseUrl.port !== "54322" ||
  !testDatabase ||
  !validPort
) {
  throw new Error(
    "npm run test:e2e で分離されたテスト環境を起動してください。",
  );
}

const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./test/e2e",
  testMatch: "**/*.spec.ts",
  workers: 1,
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  reporter: "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    {
      name: "pc",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npx next start --hostname 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
