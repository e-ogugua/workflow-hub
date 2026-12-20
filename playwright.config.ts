import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: "http://127.0.0.1:3000" },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 3000 --strictPort",
    url: "http://127.0.0.1:3000",
  },
});
