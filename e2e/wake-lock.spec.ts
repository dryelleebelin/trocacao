import type { Page } from "@playwright/test"
import { expect, test } from "./helpers.ts"

type WakeLockLog = { requests: number; held: number }

/** Troca o Wake Lock do navegador por um que só anota: nem todos os navegadores de teste o têm. */
async function fakeWakeLock(page: Page, kind: "works" | "refuses" | "missing"): Promise<void> {
  await page.addInitScript((mode) => {
    const log = { requests: 0, held: 0 }
    Object.assign(window, { wakeLockLog: log })
    const wakeLock = {
      request: () => {
        log.requests++
        if (mode === "refuses") return Promise.reject(new DOMException("não", "NotAllowedError"))
        log.held++
        return Promise.resolve({
          release: () => {
            log.held--
            return Promise.resolve()
          },
        })
      },
    }
    Object.defineProperty(Navigator.prototype, "wakeLock", {
      configurable: true,
      get: () => (mode === "missing" ? undefined : wakeLock),
    })
  }, kind)
  await page.goto("/treinar")
}

const readLog = (page: Page) =>
  page.evaluate(() => (window as unknown as { wakeLockLog: WakeLockLog }).wakeLockLog)

test("a tela fica acesa no treino, e a pausa a libera", async ({ page }) => {
  await fakeWakeLock(page, "works")
  expect((await readLog(page)).requests).toBe(0)
  await page.getByRole("button", { name: "Começar" }).click()
  await expect.poll(() => readLog(page)).toEqual({ requests: 1, held: 1 })
  await page.getByRole("button", { name: "Pausar" }).click()
  await expect.poll(() => readLog(page)).toEqual({ requests: 1, held: 0 })
  await page.getByRole("button", { name: "Continuar" }).click()
  await expect.poll(() => readLog(page)).toEqual({ requests: 2, held: 1 })
})

for (const [kind, name] of [
  ["missing", "sem Wake Lock"],
  ["refuses", "com o Wake Lock recusado"],
] as const) {
  test(`${name}, o treino funciona do mesmo jeito`, async ({ page }) => {
    await fakeWakeLock(page, kind)
    await page.getByRole("button", { name: "Começar" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Round 1 de 5")
    await expect(page.getByRole("timer")).toHaveText("2:58")
  })
}
