import {
  expect,
  expectNoAxeViolations,
  expectNoHorizontalScroll,
  readSteps,
  test,
} from "./helpers.ts"

const title = { level: 1 } as const

test.beforeEach(async ({ page }) => {
  await page.goto("/")
})

test("mostra a trava, arruma, completa e desfaz tudo", async ({ page }) => {
  const heading = page.getByRole("heading", title)
  await expect(heading).toHaveText("O corpo trava no tempo 5")
  await expect(page.getByRole("button", { name: "Joelho direito, tempo 5, trava" })).toBeVisible()

  await page.getByRole("button", { name: "Arrumar o fluxo" }).click()
  await expect(heading).toHaveText("7 golpes, e o quadril não para")
  await expect(page.getByText("Usa 5 das 8 armas.")).toBeVisible()
  expect((await readSteps(page))[4]).toBe("Joelho esquerdo")

  await page.getByRole("button", { name: "Completar o combo" }).click()
  await expect(heading).toHaveText("8 golpes, e o quadril não para")
  expect((await readSteps(page))[5]).toBe("Cotovelo direito")
  await expect(page.getByRole("button", { name: "Completar o combo" })).toBeDisabled()

  await page.getByRole("button", { name: "Desfazer" }).click()
  await page.getByRole("button", { name: "Desfazer" }).click()
  await expect(heading).toHaveText("O corpo trava no tempo 5")
  await expect(page.getByRole("button", { name: "Desfazer" })).toBeDisabled()
  await page.getByRole("button", { name: "Refazer" }).click()
  await expect(heading).toHaveText("7 golpes, e o quadril não para")
})

test("explica a pausa que não dá para preencher e completa as outras", async ({ page }) => {
  await page.getByRole("button", { name: "Limpar" }).click()
  await expect(page.getByRole("heading", title)).toHaveText("Monte um combo de oito tempos")
  await expect(page.getByRole("button", { name: "Tocar" })).toBeDisabled()

  await page.getByRole("button", { name: "Jab, tempo 1" }).click()
  await page.getByRole("button", { name: "Direto, tempo 3" }).click()
  await page.getByRole("button", { name: "Completar o combo" }).click()

  await expect(
    page.getByRole("paragraph").filter({ hasText: /^No tempo 2 só cabe uma pausa/ }),
  ).toBeVisible()
  expect((await readSteps(page)).map((step) => step !== null)).toEqual([
    true,
    false,
    ...Array<boolean>(6).fill(true),
  ])
  await expect(page.getByRole("button", { name: "Completar o combo" })).toBeDisabled()
})

test("toca, acende um tempo de cada vez e para", async ({ page }) => {
  await page.getByRole("switch", { name: "Contar quatro tempos antes" }).uncheck()
  await page.getByRole("slider", { name: "Ritmo" }).fill("160")
  await page.getByRole("button", { name: "Tocar" }).click()

  // Anota as colunas acesas por pouco mais de uma volta.
  const lit = await page.evaluate(
    () =>
      new Promise<string[]>((resolve) => {
        const seen: string[] = []
        const deadline = performance.now() + 6000
        const watch = () => {
          const now = document.querySelector<HTMLElement>("[role=columnheader][data-now]")
          const column = now?.dataset.column
          if (column !== undefined && column !== seen.at(-1)) seen.push(column)
          if (seen.length >= 9 || performance.now() > deadline) resolve(seen)
          else requestAnimationFrame(watch)
        }
        watch()
      }),
  )
  const first = Number(lit[0])
  expect(lit).toEqual(lit.map((_, index) => String((first + index) % 8)))
  expect(lit).toHaveLength(9)

  await page.getByRole("button", { name: "Parar" }).click()
  await expect(page.getByRole("button", { name: "Tocar" })).toBeVisible()
  await expect(page.locator("[data-now]")).toHaveCount(0)
})

test("funciona inteira pelo teclado", async ({ page }) => {
  const cell = (name: string) => page.getByRole("button", { name, exact: true })
  await cell("Jab, tempo 1").focus()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await expect(cell("Cotovelo esquerdo, tempo 2")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(cell("Cotovelo esquerdo, tempo 2, trava")).toBeFocused()

  await page.keyboard.press("Control+z")
  expect((await readSteps(page))[1]).toBe("Direto")
  await page.keyboard.press("Control+Shift+z")
  expect((await readSteps(page))[1]).toBe("Cotovelo esquerdo")

  await page.keyboard.press("Control+End")
  await expect(cell("Chute direito, tempo 8")).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(cell("Chute direito, tempo 8")).toBeFocused()
  await page.keyboard.press("Home")
  await expect(cell("Chute direito, tempo 1")).toBeFocused()
  // A grade é uma parada só na ordem do Tab.
  await page.keyboard.press("Tab")
  await expect(page.getByRole("radio", { name: "Ortodoxa" })).toBeFocused()
})

test("trocar de base espelha o combo e mantém a resposta", async ({ page }) => {
  await page.getByRole("radio", { name: "Canhota" }).check()
  await expect(page.getByRole("heading", title)).toHaveText("O corpo trava no tempo 5")
  expect(await readSteps(page)).toEqual([
    "Jab",
    "Direto",
    "Chute direito",
    "Direto",
    "Joelho esquerdo",
    null,
    "Jab",
    "Chute esquerdo",
  ])
})

test("bater o ritmo muda as batidas por minuto", async ({ page }) => {
  await page.getByRole("button", { name: "Bater o ritmo" }).evaluate(async (button) => {
    for (let tap = 0; tap < 4; tap++) {
      ;(button as HTMLButtonElement).click()
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  })
  const bpm = Number(await page.getByRole("slider", { name: "Ritmo" }).inputValue())
  expect(bpm).toBeGreaterThan(105)
  expect(bpm).toBeLessThanOrEqual(121)
})

test("com movimento reduzido, segue tocando", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.getByRole("switch", { name: "Contar quatro tempos antes" }).uncheck()
  await page.getByRole("button", { name: "Tocar" }).click()
  await expect(page.locator("[role=columnheader][data-now]")).toHaveCount(1)
})

test("sem rolagem lateral nem texto fora da tela, e casas de 40 px ou mais no celular", async ({
  page,
}) => {
  await expectNoHorizontalScroll(page)
  await page.setViewportSize({ width: 360, height: 800 })
  const box = await page.getByRole("button", { name: "Jab, tempo 1" }).boundingBox()
  expect(box?.height).toBeGreaterThanOrEqual(40)
  expect(box?.width).toBeGreaterThanOrEqual(24)
  await expect(page.getByRole("button", { name: "Tocar" })).toBeInViewport({ ratio: 1 })
  const slider = await page.getByRole("slider", { name: "Ritmo" }).boundingBox()
  expect(slider?.width).toBeGreaterThanOrEqual(200)
})

test("sem violações do axe, parada, vazia e tocando", async ({ page }) => {
  await expectNoAxeViolations(page)
  await page.getByRole("button", { name: "Tocar" }).click()
  await expectNoAxeViolations(page)
  await page.getByRole("button", { name: "Parar" }).click()
  await page.getByRole("button", { name: "Limpar" }).click()
  await expectNoAxeViolations(page)
})
