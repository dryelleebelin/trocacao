import type { Page } from "@playwright/test"
import { expectTextContrast } from "./contrast.ts"
import {
  expect,
  expectNoAxeViolations,
  expectNoHorizontalScroll,
  readSteps,
  test,
} from "./helpers.ts"

const heading = (page: Page) => page.getByRole("heading", { level: 1 })

test.describe("erro inesperado", () => {
  // O erro é provocado, e o React o registra no console como deve.
  test.use({ allowsConsoleErrors: true })

  test("explica, não perde o combo e oferece a saída", async ({ page, browserName }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Arrumar o fluxo" }).click()
    await page.addInitScript(() => {
      if (sessionStorage.getItem("consertado")) return
      Object.defineProperty(window, "ResizeObserver", { value: undefined })
    })
    await page.reload()
    await expect(heading(page)).toHaveText("A luta parou por um erro")
    await expectNoAxeViolations(page)
    await expectNoHorizontalScroll(page)
    if (browserName === "chromium") await expectTextContrast(page, [360, 1280])

    await page.evaluate(() => {
      sessionStorage.setItem("consertado", "sim")
    })
    await page.getByRole("button", { name: "Tentar de novo" }).click()
    await expect(heading(page)).toHaveText("7 golpes, e o quadril não para")
  })

  test("volta ao combo inicial quando o combo aberto é o problema", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Limpar" }).click()
    await page.addInitScript(() => {
      if (sessionStorage.getItem("consertado")) return
      Object.defineProperty(window, "ResizeObserver", { value: undefined })
    })
    await page.reload()
    await expect(heading(page)).toHaveText("A luta parou por um erro")
    await page.evaluate(() => {
      sessionStorage.setItem("consertado", "sim")
    })
    await page.getByRole("button", { name: "Voltar ao combo inicial" }).click()
    await expect(heading(page)).toHaveText("O corpo trava no tempo 5")
    expect((await readSteps(page))[0]).toBe("Jab")
  })
})

test("enquanto o aplicativo carrega, a marca já está no lugar", async ({ page }) => {
  const { promise: held, resolve: release } = Promise.withResolvers<undefined>()
  await page.route("**/assets/*.js", async (route) => {
    await held
    await route.continue()
  })
  await page.goto("/", { waitUntil: "commit" })
  const boot = page.locator(".boot")
  await expect(boot).toBeVisible()
  // O navegador só desenha depois do CSS. Antes dele, a medida é de uma tela que ninguém vê.
  await page.waitForFunction(() => document.styleSheets.length > 0)
  const before = await boot.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    return range.getBoundingClientRect().left
  })
  release(undefined)
  await expect(heading(page)).toHaveText("O corpo trava no tempo 5")
  await expect(boot).toHaveCount(0)
  const link = await page.getByRole("link", { name: "Trocação" }).boundingBox()
  expect(Math.abs((link?.x ?? 0) - before)).toBeLessThanOrEqual(1)
})

test("cada página informa o próprio endereço oficial, sem o combo do link", async ({ page }) => {
  const canonical = page.locator("link[rel=canonical]")
  for (const [address, path] of [
    ["/treinar", "/treinar"],
    ["/combos", "/combos"],
    ["/?c=112726018o096", "/"],
  ] as const) {
    await page.goto(address)
    await expect(heading(page)).toBeVisible()
    await expect(canonical).toHaveCount(1)
    expect(new URL((await canonical.getAttribute("href")) ?? "").pathname, address).toBe(path)
    expect(new URL((await canonical.getAttribute("href")) ?? "").search, address).toBe("")
  }
  await page.getByRole("link", { name: "Treinar" }).click()
  await expect(canonical).toHaveAttribute("href", /\/treinar$/)
})

test("título, descrição e ícones próprios", async ({ page, request }) => {
  await page.goto("/")
  await expect(page).toHaveTitle("Trocação: combos de Muay Thai no ritmo")
  await expect(page.locator("meta[name=description]")).toHaveAttribute("content", /oito tempos/)
  for (const file of ["/favicon.svg", "/og.png", "/icon-512.png", "/manifest.webmanifest"]) {
    const response = await request.get(file)
    expect(response.headers()["content-type"], file).toMatch(/image|manifest/)
  }
})

test("todo controle tem pelo menos 44 px no celular", async ({ page }) => {
  for (const path of ["/", "/treinar", "/combos", "/nao-existe"]) {
    await page.goto(path)
    await expect(heading(page)).toBeVisible()
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 800 })
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("button, a, input:not([type=radio]), label")]
          // Link no meio de uma frase é exceção na WCAG, e o rótulo de texto não é um alvo.
          .filter((element) => !element.closest("p") && !element.matches("label:not(:has(input))"))
          .filter((element) => !element.closest("label") || element.matches("label"))
          .map((element) => ({
            name: element.getAttribute("aria-label") ?? element.textContent,
            pad: element.closest("[role=grid]") !== null,
            box: element.getBoundingClientRect(),
          }))
          .filter(({ box, pad }) => box.height < 44 || box.width < (pad ? 24 : 44))
          .map(({ name, box }) => `${name}: ${Math.round(box.width)}×${Math.round(box.height)}`),
      )
      // A marca leva à mesma tela que "Compor", que tem o alvo inteiro.
      expect(
        small.filter((item) => !item.startsWith("Trocação:")),
        `${path} em ${width} px`,
      ).toEqual([])
    }
  }
})

test("com zoom de 200%, nada some nem rola para o lado", async ({ page }) => {
  // 1280 × 900 com zoom de 200% são 640 × 450 px de CSS.
  for (const path of ["/", "/treinar", "/combos", "/nao-existe"]) {
    await page.setViewportSize({ width: 640, height: 450 })
    await page.goto(path)
    await expect(heading(page)).toBeInViewport()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, path).toBeLessThanOrEqual(0)
  }
  await page.goto("/treinar")
  await page.getByRole("button", { name: "Começar" }).click()
  for (const name of ["Pausar", "Pular round", "Encerrar"]) {
    await expect(page.getByRole("button", { name })).toBeInViewport({ ratio: 1 })
  }
  await expect(page.getByRole("timer")).toBeInViewport({ ratio: 0.95 })
})
