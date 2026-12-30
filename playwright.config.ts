import { defineConfig, devices } from "@playwright/test"

const PORT = 4173
const isCI = Boolean(process.env.CI)
/** Endereço de um site já publicado. Sem ele, os testes rodam contra o build local. */
const publicUrl = process.env.E2E_URL

const desktop = { viewport: { width: 1280, height: 900 } }
const phone = { viewport: { width: 390, height: 800 }, hasTouch: true }

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: publicUrl ?? `http://127.0.0.1:${PORT}`,
    locale: "pt-BR",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium-computador", use: { ...devices["Desktop Chrome"], ...desktop } },
    { name: "chromium-celular", use: { ...devices["Desktop Chrome"], ...phone } },
    { name: "firefox-computador", use: { ...devices["Desktop Firefox"], ...desktop } },
    { name: "firefox-celular", use: { ...devices["Desktop Firefox"], ...phone } },
    { name: "webkit-computador", use: { ...devices["Desktop Safari"], ...desktop } },
    { name: "webkit-celular", use: { ...devices["Desktop Safari"], ...phone } },
  ],
  webServer: publicUrl
    ? []
    : {
        command: `npm run preview -- --port ${PORT} --strictPort --host 127.0.0.1`,
        url: `http://127.0.0.1:${PORT}`,
        reuseExistingServer: !isCI,
      },
})
