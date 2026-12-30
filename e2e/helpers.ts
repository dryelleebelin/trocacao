import AxeBuilder from "@axe-core/playwright"
import { expect, test as base, type Page } from "@playwright/test"

export const WIDTHS = [360, 390, 768, 1024, 1280, 1440, 1920]

/** Avisos que o Playwright provoca, e não o aplicativo. */
const isFromPlaywright = (text: string) =>
  text === "Service Worker registration blocked by Playwright" ||
  (text.includes("Layout was forced") && text.includes("debugger eval code"))

/** Toda página de teste reprova se houver erro ou aviso no console. */
export const test = base.extend<{ noConsoleProblems: undefined }>({
  noConsoleProblems: [
    async ({ page }, use) => {
      const problems: string[] = []
      page.on("pageerror", (error) => problems.push(error.message))
      page.on("console", (message) => {
        if (isFromPlaywright(message.text())) return
        if (["error", "warning"].includes(message.type())) problems.push(message.text())
      })
      await use(undefined)
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

export async function expectNoAxeViolations(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html ?? ""}`)).toEqual([])
}

export async function expectNoHorizontalScroll(page: Page): Promise<void> {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 })
    const { overflow, cut } = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      cut: [...document.querySelectorAll<HTMLElement>("h1, h2, p, button, label, a, span, dd, dt")]
        .filter((element) => {
          const { left, right, width: size } = element.getBoundingClientRect()
          return size > 1 && (left < -1 || right > innerWidth + 1)
        })
        .map((element) => element.textContent),
    }))
    expect(overflow, `rolagem em ${width} px`).toBeLessThanOrEqual(0)
    expect(cut, `texto fora da tela em ${width} px`).toEqual([])
  }
}

/** Lê os golpes da grade, um por tempo. */
export const readSteps = (page: Page): Promise<(string | null)[]> =>
  page.evaluate(() =>
    Array.from({ length: 8 }, (_, index) => {
      const pad = document.querySelector(
        `[role=grid] button[data-column="${index}"][aria-pressed="true"]`,
      )
      return pad?.getAttribute("aria-label")?.split(",")[0] ?? null
    }),
  )
