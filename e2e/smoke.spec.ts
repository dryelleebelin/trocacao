import { expect, test } from "@playwright/test"

test("abre sem erro no console", async ({ page }) => {
  const problems: string[] = []
  page.on("pageerror", (error) => problems.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") problems.push(message.text())
  })

  await page.goto("/")

  await expect(page.getByText("Trocação").first()).toBeVisible()
  expect(problems).toEqual([])
})
