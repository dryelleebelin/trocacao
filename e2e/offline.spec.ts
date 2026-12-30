import type { Page } from "@playwright/test"
import { expect, expectNoAxeViolations, readSteps, test as base } from "./helpers.ts"
import { openSite, type Site } from "./site.ts"

const test = base.extend<{ site: Site }>({
  site: async ({}, use) => {
    const site = await openSite()
    await use(site)
    await site.close()
  },
})
test.use({ serviceWorkers: "allow" })

const heading = (page: Page) => page.getByRole("heading", { level: 1 })
const updateNotice = (page: Page) => page.getByText("Saiu uma versão nova.")
/** Só responde com a tela pronta: logo depois de recarregar, a página ainda está vazia. */
async function version(page: Page): Promise<string | undefined> {
  await expect(heading(page)).toBeVisible()
  return page.evaluate(() => document.querySelector<HTMLMetaElement>("meta[name=versao]")?.content)
}

const expectVersion = (page: Page, expected: string) =>
  expect.poll(() => version(page).catch(() => null), { timeout: 15_000 }).toBe(expected)

/** Primeira visita: abre e espera o aplicativo se guardar inteiro. */
async function visit(page: Page, site: Site, path = "/"): Promise<void> {
  await page.goto(site.url + path)
  await page.evaluate(() => navigator.serviceWorker.ready)
}

const checkForUpdate = (page: Page) =>
  page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    await registration.update()
  })

test("depois da primeira visita, tudo funciona sem internet", async ({ page, site }) => {
  await visit(page, site)
  site.goOffline()

  await page.reload()
  await expect(heading(page)).toHaveText("O corpo trava no tempo 5")
  expect(
    await page.evaluate(async () => {
      await document.fonts.ready
      return document.fonts.check("800 40px Anybody")
    }),
  ).toBe(true)

  await page.getByRole("button", { name: "Arrumar o fluxo" }).click()
  await page.getByRole("button", { name: "Guardar" }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Guardar" }).click()
  // Sair antes de o banco responder perderia a gravação.
  await expect(page.getByRole("status").filter({ hasText: "guardado" })).toBeVisible()
  await page.goto(`${site.url}/combos`)
  await expect(page.getByRole("listitem")).toHaveCount(1)

  await page.goto(`${site.url}/?c=110203000o096`)
  expect(await readSteps(page)).toEqual([
    "Jab",
    null,
    "Direto",
    null,
    "Cotovelo esquerdo",
    null,
    null,
    null,
  ])

  await page.goto(`${site.url}/treinar`)
  await page.getByRole("button", { name: "Começar" }).click()
  await expect(heading(page)).toHaveText("Round 1 de 5")
  await expect(page.getByRole("timer")).toHaveText("2:58")
})

test("a versão nova espera a pessoa aceitar e não perde o combo", async ({ page, site }) => {
  await visit(page, site)
  await page.getByRole("button", { name: "Arrumar o fluxo" }).click()
  const steps = await readSteps(page)

  site.publish("dois")
  await checkForUpdate(page)
  await expect(updateNotice(page)).toBeVisible()
  await expectNoAxeViolations(page)
  expect(await version(page)).toBeUndefined()

  await page.getByRole("button", { name: "Atualizar" }).click()
  await expectVersion(page, "dois")
  expect(await readSteps(page)).toEqual(steps)
  await expect(updateNotice(page)).toBeHidden()
})

test("dispensado, o aviso volta na próxima visita", async ({ page, site }) => {
  await visit(page, site)
  site.publish("dois")
  await checkForUpdate(page)
  await page.getByRole("button", { name: "Fechar aviso" }).click()
  await expect(updateNotice(page)).toBeHidden()
  await page.reload()
  await expect(updateNotice(page)).toBeVisible()
  expect(await version(page)).toBeUndefined()
})

test("nunca avisa nem recarrega no meio de um round", async ({ page, context, site }) => {
  await visit(page, site, "/treinar")
  // A segunda visita já é controlada pelo aplicativo guardado, como no uso normal.
  await page.reload()
  await page.getByRole("button", { name: "Começar" }).click()
  await expect(heading(page)).toHaveText("Round 1 de 5")

  site.publish("dois")
  await checkForUpdate(page)
  const other = await context.newPage()
  await other.goto(site.url)
  await expect(updateNotice(other)).toBeVisible()
  await expect(updateNotice(page)).toBeHidden()

  // Aceitar em outra aba troca a versão, e o treino daqui segue.
  await other.getByRole("button", { name: "Atualizar" }).click()
  await expectVersion(other, "dois")
  await expect(page.getByRole("timer")).toHaveText(/^2:[0-4]\d$|^2:5[0-5]$/, { timeout: 10_000 })
  await expect(heading(page)).toHaveText("Round 1 de 5")
  expect(await version(page)).toBeUndefined()

  await page.getByRole("button", { name: "Encerrar" }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Encerrar" }).click()
  // O resumo também espera: só ao sair dele a versão muda.
  await expect(heading(page)).toHaveText("Treino encerrado no round 1")
  expect(await version(page)).toBeUndefined()
  await page.getByRole("button", { name: "Voltar para Compor" }).click()
  await expectVersion(page, "dois")
  await expect(heading(page)).toHaveText("O corpo trava no tempo 5")
})
