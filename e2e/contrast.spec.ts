import { expectTextContrast } from "./contrast.ts"
import { test } from "./helpers.ts"

test.beforeEach(({ browserName }) => {
  test.skip(browserName !== "chromium", "as cores são as mesmas; basta medir em um navegador")
})

test("todo texto de Compor tem contraste de 4,5:1", async ({ page }) => {
  await page.goto("/")
  await expectTextContrast(page)
})
