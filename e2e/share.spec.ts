import {
  expect,
  expectNoAxeViolations,
  expectNoHorizontalScroll,
  readSteps,
  test,
} from "./helpers.ts"

const LINK = "/?c=112736450o110"

test("combo recebido abre pronto, com opção de guardar, e desfazer traz o rascunho", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Arrumar o fluxo" }).click()
  await page.goto(LINK)

  await expect(page.getByText("Combo recebido por link.")).toBeVisible()
  await expect(page).toHaveURL("/")
  expect(await readSteps(page)).toEqual([
    "Jab",
    "Direto",
    "Chute esquerdo",
    "Cotovelo esquerdo",
    "Joelho direito",
    "Cotovelo direito",
    "Joelho esquerdo",
    null,
  ])
  await expect(page.getByRole("slider", { name: "Ritmo" })).toHaveValue("110")
  await expectNoAxeViolations(page)
  await expectNoHorizontalScroll(page)

  await page.getByRole("button", { name: "Guardar" }).first().click()
  await page.getByRole("dialog").getByRole("button", { name: "Guardar" }).click()
  await expect(page.getByText("Combo recebido por link.")).toBeHidden()

  await page.getByRole("button", { name: "Desfazer" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("7 golpes, e o quadril não para")
})

for (const [name, code, message] of [
  ["cortado", "11273645", "O link está cortado ou foi alterado."],
  ["alterado", "112736450o999", "O link está cortado ou foi alterado."],
  ["de versão futura", "2abc", "O link foi feito em uma versão mais nova."],
] as const) {
  test(`link ${name} abre o combo inicial com um aviso`, async ({ page }) => {
    await page.goto(`/?c=${code}`)
    await expect(page.getByText(message)).toBeVisible()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("O corpo trava no tempo 5")
    await page.getByRole("button", { name: "Fechar aviso" }).click()
    await expect(page.getByText(message)).toBeHidden()
  })
}

test("usa o menu do aparelho, copia onde ele não existe e mostra o link se nada der", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const shared: unknown[] = []
    const state = { mode: "share", shared }
    Object.assign(window, { sharing: state })
    Object.defineProperty(navigator, "share", {
      get: () =>
        state.mode === "share"
          ? (data: unknown) => Promise.resolve(void shared.push(data))
          : undefined,
    })
    Object.defineProperty(navigator, "clipboard", {
      get: () => ({
        writeText: (text: string) =>
          state.mode === "copy"
            ? Promise.resolve(void shared.push(text))
            : Promise.reject(new Error("recusado")),
      }),
    })
  })
  type Sharing = { sharing: { mode: string; shared: unknown[] } }
  const setMode = (mode: string) =>
    page.evaluate((next) => {
      ;(window as unknown as Sharing).sharing.mode = next
    }, mode)
  const shared = () => page.evaluate(() => (window as unknown as Sharing).sharing.shared)

  await page.goto("/")
  const url = `${new URL(page.url()).origin}/?c=112726018o096`
  const share = page.getByRole("button", { name: "Compartilhar" })

  await share.click()
  await expect.poll(shared).toEqual([{ title: "Trocação", url }])
  await setMode("copy")
  await share.click()
  await expect(page.getByText("Link copiado.")).toBeVisible()
  expect(await shared()).toHaveLength(2)
  await setMode("none")
  // Pelo teclado: no Safari, o clique do mouse não foca o botão, e não haveria foco a devolver.
  await share.press("Enter")
  await expect(page.getByRole("dialog").getByRole("textbox", { name: "Link" })).toHaveValue(url)
  await expectNoAxeViolations(page)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(share).toBeFocused()
})
