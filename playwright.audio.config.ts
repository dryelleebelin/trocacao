import { defineConfig, devices } from "@playwright/test"

const PORT = 4174

/** Mede o áudio de verdade, em tempo real. Por padrão, 2 minutos por teste. */
export default defineConfig({
  testDir: "./tests-audio",
  fullyParallel: true,
  // Poucos por vez: a medição de um não pode pesar na do outro.
  workers: 2,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        channel: "chromium",
        // O Playwright desliga os freios de segundo plano. Aqui eles precisam valer.
        launchOptions: {
          ignoreDefaultArgs: [
            "--disable-background-timer-throttling",
            "--disable-backgrounding-occluded-windows",
            "--disable-renderer-backgrounding",
          ],
        },
      },
    },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
})
