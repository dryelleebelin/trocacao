import AxeBuilder from "@axe-core/playwright"
import { expect, test as base, type Page } from "@playwright/test"

export const WIDTHS = [360, 390, 768, 1024, 1280, 1440, 1920]

/**
 * O que o próprio Playwright provoca no Firefox: um aviso ao ler a página enquanto ela carrega e um
 * erro interno dele ao encerrar um Worker.
 */
const isFromPlaywright = (text: string) =>
  (text.includes("Layout was forced") && text.includes("debugger eval code")) ||
  text.includes("chrome://juggler/")

/** Toda página de teste reprova se houver erro ou aviso no console. */
export const test = base.extend<{
  installs: boolean
  allowsConsoleErrors: boolean
  noConsoleProblems: undefined
}>({
  /** Só os testes sem internet instalam o aplicativo. Nos outros, o navegador é um sem essa função. */
  installs: [false, { option: true }],
  /** Só para os testes que provocam um erro. */
  allowsConsoleErrors: [false, { option: true }],
  page: async ({ page, installs }, use) => {
    if (!installs) {
      await page.addInitScript(() => {
        Reflect.deleteProperty(Navigator.prototype, "serviceWorker")
      })
    }
    await use(page)
  },
  noConsoleProblems: [
    async ({ page, allowsConsoleErrors }, use) => {
      const problems: { text: string; url?: string }[] = []
      // No site publicado, a página não encontrada responde 404, e o navegador registra isso no
      // console. Vale só para o endereço aberto: um arquivo que falte dentro da página reprova.
      const notFoundPages = new Set<string>()
      page.on("response", (response) => {
        if (response.status() === 404 && response.request().isNavigationRequest()) {
          notFoundPages.add(response.url())
        }
      })
      page.on("pageerror", (error) => problems.push({ text: error.message }))
      page.on("console", (message) => {
        if (isFromPlaywright(message.text())) return
        if (["error", "warning"].includes(message.type())) {
          problems.push({ text: message.text(), url: message.location().url })
        }
      })
      await use(undefined)
      const unexpected = problems.filter(
        ({ text, url }) => !(text.includes("404") && url !== undefined && notFoundPages.has(url)),
      )
      if (!allowsConsoleErrors) expect(unexpected).toEqual([])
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
