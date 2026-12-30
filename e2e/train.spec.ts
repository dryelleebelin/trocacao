import type { Page } from "@playwright/test"
import { expectTextContrast } from "./contrast.ts"
import { expect, expectNoAxeViolations, expectNoHorizontalScroll, test } from "./helpers.ts"

const heading = (page: Page) => page.getByRole("heading", { level: 1 })
const time = (page: Page) => page.getByRole("timer")

/** Anda o relógio da página. O worker do treino é de verdade e percebe na hora. */
async function jump(page: Page, seconds: number): Promise<void> {
  await page.clock.fastForward(seconds * 1000)
  await page.clock.runFor(50)
}

const secondsLeft = async (page: Page) => {
  const [minutes = 0, seconds = 0] = (await time(page).innerText()).split(":").map(Number)
  return minutes * 60 + seconds
}

test.beforeEach(async ({ page }) => {
  await page.clock.install()
  await page.goto("/treinar")
})

test("ajusta, lembra e respeita os limites", async ({ page }) => {
  await expect(heading(page)).toHaveText("19 minutos de treino")
  await page.getByRole("button", { name: "Aumentar: descanso" }).click()
  await expect(heading(page)).toHaveText("20 minutos de treino")
  const fewer = page.getByRole("button", { name: "Diminuir: rounds" })
  for (let round = 5; round > 1; round--) await fewer.click()
  await expect(fewer).toBeDisabled()
  await expect(heading(page)).toHaveText("3 minutos de treino")
  await page.reload()
  await expect(heading(page)).toHaveText("3 minutos de treino")
})

test("treino completo: lutas, descansos, pausa e resumo no tempo certo", async ({ page }) => {
  const fewer = page.getByRole("button", { name: "Diminuir: rounds" })
  for (let round = 5; round > 2; round--) await fewer.click()
  await page.getByRole("button", { name: "Começar" }).click()
  await expect(heading(page)).toHaveText("Round 1 de 2")

  await jump(page, 60)
  await expect.poll(() => secondsLeft(page)).toBeLessThanOrEqual(120)
  await page.getByRole("button", { name: "Pausar" }).click()
  const frozen = await secondsLeft(page)
  await jump(page, 600)
  expect(await secondsLeft(page)).toBe(frozen)
  await page.getByRole("button", { name: "Continuar" }).click()
  await expect(page.getByRole("button", { name: "Pausar" })).toBeVisible()

  await jump(page, frozen - 5)
  await expect(page.getByText("Últimos 10 segundos.")).toBeAttached()
  await jump(page, 6)
  await expect(heading(page)).toHaveText("Descanso")
  await expect(page.getByText("Round 2", { exact: true })).toBeVisible()
  await jump(page, 60)
  await expect(heading(page)).toHaveText("Round 2 de 2")
  await jump(page, 181)

  await expect(heading(page)).toHaveText("Treino completo")
  await expect(page.getByRole("definition").filter({ hasText: "6:00" })).toBeVisible()
  await expect(page.getByText("Do primeiro ao último sino, 7:00 com os descansos.")).toBeVisible()
  await page.getByRole("button", { name: "Treinar de novo" }).click()
  await expect(heading(page)).toHaveText("7 minutos de treino")
})

test("pula o round, encerra com confirmação e conta só o que foi lutado", async ({ page }) => {
  await page.getByRole("button", { name: "Começar" }).click()
  await expect(heading(page)).toHaveText("Round 1 de 5")
  await jump(page, 30)
  await page.getByRole("button", { name: "Pular round" }).click()
  await expect(heading(page)).toHaveText("Descanso")
  await page.getByRole("button", { name: "Pular descanso" }).click()
  await expect(heading(page)).toHaveText("Round 2 de 5")

  await page.getByRole("button", { name: "Encerrar" }).click()
  const dialog = page.getByRole("dialog", { name: "Encerrar o treino?" })
  await expectNoAxeViolations(page)
  await dialog.getByRole("button", { name: "Continuar treinando" }).click()
  await expect(page.getByRole("button", { name: "Pausar" })).toBeVisible()
  await page.getByRole("button", { name: "Encerrar" }).click()
  await dialog.getByRole("button", { name: "Encerrar" }).click()
  await expect(heading(page)).toHaveText("Treino encerrado no round 2")
})

test("a barra de espaço pausa, e sair da tela guarda o treino em pausa", async ({ page }) => {
  // Entra por um link, para voltar no histórico não recarregar a página.
  await page.goto("/")
  await page.getByRole("link", { name: "Treinar" }).click()
  await page.getByRole("button", { name: "Começar" }).click()
  await expect(heading(page)).toBeFocused()
  await page.keyboard.press("Space")
  await expect(page.getByRole("button", { name: "Continuar" })).toBeVisible()
  await page.keyboard.press("Space")
  await jump(page, 20)
  await page.goBack()
  await expect(heading(page)).toHaveText("O corpo trava no tempo 5")
  await jump(page, 300)
  await page.goForward()
  await expect(heading(page)).toHaveText("Round 1 de 5")
  await expect(page.getByRole("button", { name: "Continuar" })).toBeVisible()
  expect(await secondsLeft(page)).toBeGreaterThan(150)
})

test("combo vazio não treina e mostra o caminho", async ({ page }) => {
  await page.getByRole("link", { name: "Compor" }).click()
  await page.getByRole("button", { name: "Limpar" }).click()
  await page.getByRole("link", { name: "Treinar" }).click()
  await expect(page.getByText("O combo está vazio.")).toBeVisible()
  await expect(page.getByRole("button", { name: "Começar" })).toBeDisabled()
  await expectNoAxeViolations(page)
})

for (const [name, seconds, title] of [
  ["ajustes", null, "19 minutos de treino"],
  ["round", 0, "Round 1 de 5"],
  ["descanso", 181, "Descanso"],
  ["resumo", 1200, "Treino completo"],
] as const) {
  test(`${name}: sem violações do axe nem rolagem lateral`, async ({ page }) => {
    if (seconds !== null) {
      await page.getByRole("button", { name: "Começar" }).click()
      await expect(heading(page)).toHaveText("Round 1 de 5")
      await jump(page, seconds)
    }
    await expect(heading(page)).toHaveText(title)
    await expectNoAxeViolations(page)
    await expectNoHorizontalScroll(page)
  })
}

test("contraste nos ajustes, no round, no descanso e no resumo", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "as cores são as mesmas; basta medir em um navegador")
  const widths = [360, 820, 1280]
  await expectTextContrast(page, widths)
  await page.getByRole("button", { name: "Começar" }).click()
  // Em pausa, o número não muda entre a leitura e a captura.
  const measurePaused = async () => {
    await page.getByRole("button", { name: "Pausar" }).click()
    await expectTextContrast(page, widths)
    await page.getByRole("button", { name: "Continuar" }).click()
    await expect(page.getByRole("button", { name: "Pausar" })).toBeVisible()
  }
  await measurePaused()
  await jump(page, 172)
  await expect(page.getByText("Últimos 10 segundos.")).toBeAttached()
  await measurePaused()
  await jump(page, 11)
  await expect(heading(page)).toHaveText("Descanso")
  await measurePaused()
  await jump(page, 1200)
  await expect(heading(page)).toHaveText("Treino completo")
  await expectTextContrast(page, widths)
})

test("o nome mais longo cabe inteiro, deitado, em pé e na televisão", async ({ page }) => {
  // Cotovelo esquerdo no tempo 1, e nada mais.
  await page.goto("/?c=130000000o096")
  await page.getByRole("link", { name: "Treinar" }).click()
  await page.getByRole("button", { name: "Começar" }).click()
  const strike = page.getByText("Cotovelo esquerdo", { exact: true })
  for (const [width, height] of [
    [360, 640],
    [390, 800],
    [640, 450],
    [800, 360],
    [768, 1024],
    [1024, 768],
    [1280, 900],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height })
    const cut = await strike.evaluate((element) => {
      const range = document.createRange()
      range.selectNodeContents(element)
      const { right, bottom } = range.getBoundingClientRect()
      return right > innerWidth || bottom > innerHeight
    })
    expect(cut, `${width} × ${height}`).toBe(false)
  }
})
