import type { Page } from "@playwright/test"
import { expect, test } from "./helpers.ts"

const focusedName = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement
    return element?.getAttribute("aria-label") ?? element?.textContent.trim() ?? ""
  })

/** Anda com Tab até o controle, como faria quem não usa mouse, e confere que o foco aparece. */
async function tabTo(page: Page, name: string): Promise<void> {
  for (let press = 0; press < 60; press++) {
    await page.keyboard.press("Tab")
    if ((await focusedName(page)) !== name) continue
    const outline = await page.evaluate(() => {
      const element = document.activeElement
      return element ? parseFloat(getComputedStyle(element).outlineWidth) : 0
    })
    expect(outline, `foco visível em ${name}`).toBeGreaterThanOrEqual(3)
    return
  }
  throw new Error(`Tab não chegou a ${name}`)
}

test("guarda, treina e encerra só com o teclado", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "o Safari só leva o Tab a links e botões se a pessoa ligar")
  const heading = page.getByRole("heading", { level: 1 })
  await page.goto("/")
  await tabTo(page, "Arrumar o fluxo")
  await page.keyboard.press("Enter")
  await expect(heading).toHaveText("7 golpes, e o quadril não para")

  await tabTo(page, "Guardar")
  await page.keyboard.press("Enter")
  await page.keyboard.type("Só no teclado")
  await page.keyboard.press("Enter")
  await expect(page.getByText("“Só no teclado” guardado.")).toBeVisible()
  expect(await focusedName(page)).toBe("Guardar")

  await page.goto("/treinar")
  await expect(page.getByText("Só no teclado")).toBeVisible()
  await tabTo(page, "Diminuir: rounds")
  await page.keyboard.press("Enter")
  await expect(heading).toHaveText("15 minutos de treino")
  await page.keyboard.press("Shift+Tab")
  expect(await focusedName(page)).toBe("Começar")
  await page.keyboard.press("Enter")
  await expect(heading).toBeFocused()

  await tabTo(page, "Encerrar")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
  expect(await focusedName(page)).toBe("Encerrar")
  await page.keyboard.press("Enter")
  await tabTo(page, "Encerrar")
  await page.keyboard.press("Enter")
  await expect(heading).toHaveText("Treino encerrado no round 1")
})
