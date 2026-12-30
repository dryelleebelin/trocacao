import { expectTextContrast } from "./contrast.ts"
import { test } from "./helpers.ts"

test.beforeEach(({ browserName }) => {
  test.skip(browserName !== "chromium", "as cores são as mesmas; basta medir em um navegador")
})

test("todo texto de Compor tem contraste de 4,5:1", async ({ page }) => {
  await page.goto("/")
  await expectTextContrast(page)
})

test("todo texto de Meus combos, vazia e com combos", async ({ page }) => {
  await page.goto("/combos")
  await expectTextContrast(page, [360, 768, 1280])
  await page.goto("/")
  await page.getByRole("button", { name: "Guardar" }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Guardar" }).click()
  await page.getByRole("link", { name: "Combos" }).click()
  await page.getByRole("button", { name: "Fechar aviso" }).click()
  await expectTextContrast(page)
})

test("todo texto da página não encontrada", async ({ page }) => {
  await page.goto("/nao-existe")
  await expectTextContrast(page)
})
